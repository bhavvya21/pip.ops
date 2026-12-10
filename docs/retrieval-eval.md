Pip.ops retrieval evaluation

I tested the Pip.ops keyword retriever on five synthetic policy documents using ten questions. For each answerable question, I checked whether the top result contained the expected evidence. I ran the same questions twice: once with the documents in order and once in reverse order. This tests retrieval only, not generated answers or the hosted app.

Questions and results
1. What is the deadline to return unused equipment after delivery? Expected: 30 calendar days. The returns page ranked first in both runs.
2. Who approves a return after the 30-day window? Expected: a manager. The returns page ranked first in both runs.
3. How long do approved refunds to the original payment method take? Expected: 7 business days. The refunds page ranked first in both runs.
4. Who must approve a partial refund? Expected: finance. The refunds page ranked first in both runs.
5. How often should the soil moisture sensor be calibrated? Expected: every 14 days. The sensor maintenance page ranked first in both runs.
6. How low can spare-pump stock go before a restock request? Expected: below 12 units. The warehouse inventory page ranked first in both runs.
7. When is the weekly dashboard published? Expected: Monday by 4 p.m. The reporting page ranked first in both runs.
8. Who handles reimbursements when the money transfer fails? Expected: finance. The refunds page ranked first in the original order, but the warehouse inventory page ranked first when the order was reversed.
9. What is the international shipping charge to Singapore? No answer in the documents. The retriever returned the returns page first, then the reporting page first in the reversed run.
10. How do employees enrol for dental insurance? No answer in the documents. The retriever returned the sensor maintenance page first, then the reporting page first in the reversed run.
What I learned

The correct source ranked first for 8 of 8 answerable questions in the original order and 7 of 8 in reverse order. The reimbursement question produced a tied score, so document order decided the result. Both unanswerable questions still returned passages. My next step is to test whether synonym-aware reranking helps with paraphrases and when the system should return “no supporting evidence.”

Test documents

Page 1: Returns. Customers can return unused equipment within 30 calendar days of delivery. A manager must approve any return after the 30-day window. The support team records a return reason and order number.

Page 2: Refunds. Approved refunds go back to the original payment method within 7 business days. If payment fails, the finance team reviews the order and contacts the customer. Partial refunds require finance approval.

Page 3: Sensor maintenance. Calibrate the soil moisture sensor every 14 days with dry and saturated reference samples. Log both readings and the calibration date. For repeated zero readings, inspect the connector before replacing the sensor.

Page 4: Warehouse inventory. Warehouse supervisors count spare pumps every Friday. When stock drops below 12 units, create a restock request. The inventory team checks purchase order numbers before receiving replacement units.

Page 5: Reporting. Operations publishes the weekly dashboard by 4 p.m. on Monday. Flag a missing column before sending the export. The reporting lead signs off on the final spreadsheet.
