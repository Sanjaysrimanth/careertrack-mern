# Manual Test Plan

Record the real result of each test after running the application. The status column starts as **Not Run** on purpose.

| ID | Scenario | Steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| CT-01 | API health | Open `/api/health` | JSON response with `status: ok` | TODO | Not Run |
| CT-02 | Initial empty state | Open the frontend with an empty database | Empty-state message and add button appear | TODO | Not Run |
| CT-03 | Create a valid application | Add company, role, date, and submit | Record appears in list and is stored in MongoDB | TODO | Not Run |
| CT-04 | Required company validation | Submit without company | Submission is rejected with a useful message | TODO | Not Run |
| CT-05 | Required role validation | Submit without job title | Submission is rejected with a useful message | TODO | Not Run |
| CT-06 | Minimum text length | Enter one character for company or role | Validation prevents the invalid value | TODO | Not Run |
| CT-07 | Invalid job URL | Enter a URL without `http://` or `https://` | UI/API rejects the URL | TODO | Not Run |
| CT-08 | Edit an application | Change company or role and save | Updated values appear in the list and persist after refresh | TODO | Not Run |
| CT-09 | Status update | Change Applied to Interview | Row status and dashboard counts update | TODO | Not Run |
| CT-10 | Offer status | Change an application to Offer | Offer count updates | TODO | Not Run |
| CT-11 | Search by company | Search for part of a company name | Matching records remain visible | TODO | Not Run |
| CT-12 | Search by role | Search for part of a job title | Matching records remain visible | TODO | Not Run |
| CT-13 | Filter by status | Select Interview tab | Only Interview records appear | TODO | Not Run |
| CT-14 | Clear search | Clear search field | Records matching the active status filter return | TODO | Not Run |
| CT-15 | Delete a record | Delete a record and confirm | Record disappears and is removed from MongoDB | TODO | Not Run |
| CT-16 | Cancel deletion | Start delete and cancel confirmation | Record remains unchanged | TODO | Not Run |
| CT-17 | Invalid record ID | Send PUT to `/api/applications/not-an-id` | API returns HTTP 400 | TODO | Not Run |
| CT-18 | Missing record | Request update/delete for a valid but nonexistent ID | API returns HTTP 404 | TODO | Not Run |
| CT-19 | Invalid status | Send a status outside the allowed list | API rejects it with validation error | TODO | Not Run |
| CT-20 | API unavailable | Stop Express and reload frontend | UI displays a connection error and retry action | TODO | Not Run |
| CT-21 | MongoDB unavailable at startup | Stop MongoDB and start server | Server reports startup failure rather than pretending to be ready | TODO | Not Run |
| CT-22 | Mobile layout | Open at a narrow viewport | Main controls remain usable without layout overlap | TODO | Not Run |

## Execution record

- **Tester:** TODO
- **Date/time:** TODO
- **Browser and version:** TODO
- **Node.js version:** TODO
- **MongoDB environment:** Local / Atlas (select one)
- **Known issues:** TODO
