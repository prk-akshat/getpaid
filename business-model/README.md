# Business model

**[Download the Excel file](GetPaid-business-model.xlsx)** · [Open it in the browser](https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fraw.githubusercontent.com%2Fprk-akshat%2Fgetpaid%2Fmain%2Fbusiness-model%2FGetPaid-business-model.xlsx)

Every figure on the deck's business pages comes from this workbook. It is a model, not a forecast. Blue cells are typed in, black cells are formulas. The first sheet marks each input as a source or my guess, and says how the pilot would check it.

| Sheet | What it answers |
|---|---|
| Inputs | What the model assumes, and where each number comes from |
| One wholesaler | What Razorpay earns from one owner in a year, and keeps after costs |
| Market | How big it gets: all wholesale firms, consumer goods, and which category first |
| Five years | Revenue, costs and profit, year by year |
| If I am wrong | Profit when one guess fails, or two |
| Pilot | What the test costs, and how many owners pay it back |
| Is 2% fair to the owner | When the fee is worth paying |

## Five years, ₹ crore

| | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |
|---|---|---|---|---|---|
| Wholesalers | 2,000 | 12,000 | 40,000 | 80,000 | 1,30,000 |
| Collection fees | 4.0 | 23.9 | 79.6 | 159.2 | 258.7 |
| Commission from lenders | 0 | 5.5 | 36.8 | 110.4 | 239.2 |
| Payment costs | −2.6 | −15.5 | −51.7 | −103.5 | −168.2 |
| Running the lender link | 0 | −1.1 | −7.4 | −22.1 | −47.8 |
| AI and set-up | −1.2 | −6.4 | −18.8 | −29.6 | −40.6 |
| Team | −3.0 | −7.5 | −15.0 | −22.0 | −30.0 |
| **Profit before tax** | **−2.8** | **−1.2** | **23.5** | **92.4** | **211.3** |

## If I am wrong, profit in year 5, ₹ crore

| What goes wrong | Profit |
|---|---|
| The fee has to be 1%, not 2% | 166 |
| Only 10% of late money comes by link, not 30% | 151 |
| Lenders pay half as much | 116 |
| Half as many wholesalers join | 91 |
| 22% of sales are on credit, the study's median, not 40% | 84 |
| Lenders never join | 20 |
| A 1% fee and no lenders | −25 |

`five-year-model.py` gives the same figures from code. I use it to check the workbook.
