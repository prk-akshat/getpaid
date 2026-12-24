"""Does AI choosing the ACTION per late shop beat a simple rule by more than AI choosing whom to call?

Everything is invented. The world and the rules were written before any result was seen.
Each week every late shop gets one of: leave alone, reminder for the full amount, offer to pay half.
The owner then calls K of the shops that have not paid. Each way of deciding runs its own 20 weeks
from the same starting point with the same luck. Score: late money still stuck, averaged over the weeks.
H = how differently shops respond to a reminder, a half-payment offer and a call. Unknown, so swept.

Run: python3 sim_actions.py 100 [calls per week] [share of past weeks with varied actions] [how often bills go late] [pull of a half offer]
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor

N, WEEKS, TRAIN = 80, 52, 32
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 100
CALLS = int(sys.argv[2]) if len(sys.argv) > 2 else 4
VARIED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
INFLOW = float(sys.argv[4]) if len(sys.argv) > 4 else -3.2  # how often bills go late; see "Setting" in the README
HALF_PULL = float(sys.argv[5]) if len(sys.argv) > 5 else 0.1  # how readily shops accept a half-payment offer
LEAVE, REMIND, HALF, CALL = 0, 1, 2, 3
MESSAGE_RULES = ["remind all", "half if over 21 days late", "half if last message failed"]
CALL_RULES = ["largest", "largest that paid after last call"]
sig = lambda x: 1 / (1 + np.exp(-x))


def chances(world, week, age, H):
    """True chance that each shop pays, for each action. Half offers bring in half the money."""
    a, r, c, k, t0 = world
    mood = a - 1.5 * np.clip((week - t0) / 10, 0, 1) - 1.0 * (age > 35)
    return np.stack([sig(-1.2 + mood), sig(-0.5 + mood + H * r), sig(HALF_PULL + 0.4 * mood + H * c), sig(-0.5 + mood + H * k)])


SHARE = np.array([1.0, 1.0, 0.5, 1.0])


class State:
    def __init__(self):
        self.late, self.age = np.zeros(N), np.zeros(N)
        self.tries, self.wins = np.zeros((4, N)), np.zeros((4, N))
        self.last_msg, self.last_call = np.ones(N), np.ones(N)

    def copy(self):
        s = State()
        for key, value in self.__dict__.items():
            setattr(s, key, value.copy())
        return s

    def features(self, usual, action):
        rate = (self.wins + 1) / (self.tries + 2)
        return np.column_stack([self.age, self.late / usual, *rate, self.tries.sum(0), self.last_msg, self.last_call,
                                *[(action == j) * 1.0 for j in range(4)]])

    def settle(self, who, action, paid, usual):
        """Record what happened after an action and take the money off."""
        idx = np.where(who)[0]
        act, ok = action[idx], paid[idx]
        self.tries[act, idx] += 1
        self.wins[act, idx] += ok
        is_call = act == CALL
        self.last_call[idx[is_call]] = ok[is_call]
        self.last_msg[idx[~is_call]] = ok[~is_call]
        self.late[idx] -= ok * SHARE[act] * self.late[idx]
        self.late = np.where(self.late < 0.1 * usual, 0, self.late)  # tiny leftovers count as cleared
        self.age = np.where(self.late > 0, self.age, 0)


def run(job):
    seed, H = job
    g = np.random.default_rng(seed)
    usual = g.lognormal(np.log(12000), 0.45, N)
    a, r, k = g.normal(size=(3, N))
    c = -0.5 * a + 0.866 * g.normal(size=N)  # shops that pay badly tend to be short of cash
    t0 = np.where(g.random(N) < 0.3, g.integers(5, 60, N), 999)  # 30% run into cash trouble at some point
    world = (a, r, c, k, t0)
    stress = np.clip((np.arange(WEEKS)[:, None] - t0) / 10, 0, 1)
    new_late = np.where(g.random((WEEKS, N)) < sig(INFLOW - 0.8 * a + 1.5 * stress), usual * g.lognormal(0, 0.25, (WEEKS, N)), 0)
    luck, luck_call = g.random((WEEKS, N)), g.random((WEEKS, N))

    def start_week(s, w):
        s.age = np.where(s.late > 0, s.age + 7, 0)
        s.late = s.late + np.where(s.age > 35, 0, new_late[w])  # no fresh credit to a shop more than 35 days late

    # Past weeks: the owner's own mixed behaviour, which the model learns from
    s, X, Y = State(), [], []
    for w in range(TRAIN):
        start_week(s, w)
        varied = g.random() < VARIED
        action = g.choice([LEAVE, REMIND, HALF], N, p=[0.25, 0.5, 0.25]) if varied else np.full(N, REMIND)
        p = chances(world, w, s.age, H)
        for stage in ("message", "call"):
            who = s.late > 0
            if stage == "message":
                paid = luck[w] < p[action, np.arange(N)]
            else:
                pool = np.where(who & ~paid)[0]
                pick = g.choice(pool, min(CALLS, len(pool)), replace=False) if g.random() < 0.5 else pool[np.argsort(-s.late[pool])[:CALLS]]
                who, action = np.isin(np.arange(N), pick), np.full(N, CALL)
                paid = luck_call[w] < p[CALL]
            X.append(s.features(usual, action)[who]); Y.append((paid * SHARE[action])[who])
            s.settle(who, action, paid, usual)
    model = HistGradientBoostingRegressor(max_iter=80, max_depth=4, learning_rate=0.07, min_samples_leaf=15,
                                          l2_regularization=1).fit(np.vstack(X), np.concatenate(Y))

    def play(message, call):
        t, stuck, sent, needless, late_shops = s.copy(), 0, 0, 0, 0
        for w in range(TRAIN, WEEKS):
            start_week(t, w)
            p = chances(world, w, t.age, H)
            guess = lambda j: model.predict(t.features(usual, np.full(N, j)))
            if message == "remind all": action = np.full(N, REMIND)
            elif message == "half if over 21 days late": action = np.where(t.age > 21, HALF, REMIND)
            elif message == "half if last message failed": action = np.where(t.last_msg > 0, REMIND, HALF)
            elif message == "AI": action = np.where(guess(HALF) > guess(REMIND), HALF, REMIND)
            elif message == "AI, may leave alone":
                full, half, none = guess(REMIND), guess(HALF), guess(LEAVE)
                action = np.where(np.maximum(full, half) - none < 0.05, LEAVE, np.where(half > full, HALF, REMIND))
            else: action = np.where(p[HALF] * 0.5 > p[REMIND], HALF, REMIND)
            who = t.late > 0
            paid = luck[w] < p[action, np.arange(N)]
            late_shops += who.sum(); sent += (who & (action != LEAVE)).sum()
            needless += (who & (action != LEAVE) & (luck[w] < p[LEAVE])).sum()
            t.settle(who, action, paid, usual)
            pool = np.where(who & ~paid & (t.late > 0))[0]
            worth = {"largest": t.late, "largest that paid after last call": t.late * (t.last_call > 0) + t.late / 1e6,
                     "AI": np.clip(guess(CALL), 0, 1) * t.late, "perfect": p[CALL] * t.late}[call]
            who = np.isin(np.arange(N), pool[np.argsort(-worth[pool])[:CALLS]])
            t.settle(who, np.full(N, CALL), luck_call[w] < p[CALL], usual)
            stuck += t.late.sum()
        weeks = WEEKS - TRAIN
        return stuck / weeks, sent / weeks, needless / weeks, late_shops / weeks

    out = {(m, c): play(m, c) for m in MESSAGE_RULES for c in CALL_RULES + ["AI"]}
    out |= {(m, c): play(m, c) for m in ("AI", "AI, may leave alone") for c in CALL_RULES + ["AI"]}
    out["perfect", "perfect"] = play("perfect", "perfect")
    return out


if __name__ == "__main__":
    print(f"{RUNS} runs, {CALLS} calls a week, varied actions in {VARIED:.0%} of past weeks")
    for H in (0.0, 0.5, 1.0, 2.0):
        with ProcessPoolExecutor(4) as pool:
            R = list(pool.map(run, [(seed, H) for seed in range(RUNS)]))
        val = {key: np.array([run_[key][0] for run_ in R]) for key in R[0]}
        mean = {key: v.mean() for key, v in val.items()}
        rule = min(((m, c) for m in MESSAGE_RULES for c in CALL_RULES), key=mean.get)
        rank = min(((m, "AI") for m in MESSAGE_RULES), key=mean.get)
        act_only = min((("AI", c) for c in CALL_RULES), key=mean.get)
        print(f"\nH={H}: late shops a week: {np.mean([x["remind all", "largest"][3] for x in R]):.0f} with the simplest rule, {np.mean([x[rule][3] for x in R]):.0f} with the best rule")
        rows = [("Simplest: remind all, call largest", ("remind all", "largest")), (f"Best rule: {rule}", rule), (f"AI ranks calls only: {rank}", rank),
                (f"AI picks message only: {act_only}", act_only), ("AI picks message and calls", ("AI", "AI")),
                ("Same, may leave alone", ("AI, may leave alone", "AI")), ("Perfect knowledge", ("perfect", "perfect"))]
        for name, key in rows:
            v = val[key]
            gain = 100 * (1 - v / val[rule])
            print(f"  {name:75s} stuck Rs {v.mean():8.0f}  cut vs best rule {100 * (1 - v.mean() / val[rule].mean()):5.1f}%"
                  f" (se {gain.std() / RUNS ** .5:.1f}) wins {100 * (v < val[rule]).mean():3.0f}%"
                  f"  msgs {np.mean([x[key][1] for x in R]):4.1f} needless {np.mean([x[key][2] for x in R]):4.1f}")
