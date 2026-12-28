# Argus

Build ARGUS — Financial Fraud Intelligence & Recovery Platform



Build a polished, enterprise-grade web application called ARGUS, a graph-based financial fraud intelligence and recovery coordination platform designed for Ghana's financial ecosystem.



1. Product Vision



ARGUS helps banks, telecommunications companies, fintechs, and authorized fraud investigators coordinate the tracing and recovery of stolen mobile money and financial assets.



The platform focuses on:



- Tracing stolen funds across multiple wallets and financial institutions.

- Identifying suspicious transaction networks and potential mule accounts.

- Prioritizing accounts and wallets for urgent hold requests.

- Coordinating and tracking recovery requests between institutions.

- Sharing privacy-preserving fraud intelligence.

- Monitoring recovery performance through operational analytics.



Important: This is a frontend MVP demonstration. Use realistic but entirely fictional Ghanaian data. Do not connect to real banking systems, telecommunications APIs, payment gateways, or external databases.



2. Design Direction



Create a sophisticated financial intelligence command platform.



Visual inspiration:



- Palantir Foundry.

- Stripe Dashboard.

- Modern financial crime investigation software.

- Enterprise intelligence and operations platforms.



Design characteristics:



- Dark navy / charcoal interface.

- Professional, restrained use of cyan, blue, amber and red.

- Clean typography.

- Dense but readable data tables.

- Subtle borders and carefully spaced components.

- Interactive charts and graph visualizations.

- Responsive desktop-first layout, with mobile support.



Avoid:



- Generic SaaS landing-page styling.

- Excessive gradients.

- Oversized cards.

- Unnecessary animations.

- Cartoonish illustrations.

- Excessive rounded corners.



The application should feel like software used by a financial crime investigation and recovery operations team.



3. Application Layout



Create a persistent dashboard layout with:



Sidebar Navigation



Overview



- Command Center



Recovery Operations



- Multi-channel Fraud Reporting

- Fraud Cases

- Fund Tracing

- Hold Requests

- Recovery & Resolution Tracking

- Incident Collaboration



Intelligence



- Transaction Intelligence

- Graph-Based Network Analysis

- Entity Explorer

- Entity Resolution

- Fraud Alert Management

- Cross-Institutional Intelligence Sharing

- Centralised Fraud Intelligence Database



Administration



- Institutions

- Reports & Analytics

- Audit Trail & Access Control

- Settings



Add the ARGUS logo and product name at the top.



At the bottom show:



- Current fictional user.

- Role: Fraud Investigation Analyst.

- Institution: ARGUS Demo Operations.

- Profile and logout controls.



4. Command Center Dashboard



Create a comprehensive operational dashboard.



KPI Cards



Display:



- Total Reported Fraud: GHS 2,450,000

- Funds Currently Held: GHS 875,000

- Funds Recovered: GHS 620,000

- Active Fraud Cases: 128

- Pending Hold Requests: 34

- Average Time to First Hold: 18 minutes



All numbers are fictional demonstration data.



Charts



Include:



1. Reported vs Held vs Recovered funds over time.

2. Fraud cases by institution.

3. Recovery rate trend.

4. Fraud type distribution.

5. Hold request response performance.



Recent Activity



Show a timeline of recent events:



- New fraud case submitted.

- Transaction tracing completed.

- Hold request submitted to MTN MoMo.

- Hold request acknowledged by a bank.

- Funds partially recovered.

- Suspicious wallet linked to another case.



Priority Alerts



Show urgent cases requiring attention, with severity indicators and clear actions.



5. Fraud Cases Module



Create a complete case management interface.



Case Table



Columns:



- Case ID.

- Date reported.

- Fraud category.

- Victim identifier (masked).

- Reported amount.

- Institution.

- Current status.

- Priority.

- Assigned investigator.



Include:



- Search.

- Filtering by status, institution, fraud type and date.

- Sorting.

- Pagination.

- Export CSV button using local mock data.



Case Details



When a case is opened, show a detailed investigation workspace containing:



Case Overview



- Case ID.

- Description.

- Reported amount.

- Fraud category.

- Date and time.

- Reporting institution.

- Assigned investigator.

- Case status.



Transaction History

Display fictional transfers with:



- Transaction ID.

- Sender.

- Recipient.

- Amount.

- Institution.

- Timestamp.

- Transaction status.



Evidence



- Uploaded evidence placeholders.

- Evidence filename.

- Upload timestamp.

- File hash placeholder.

- Evidence status.



Investigation Timeline

A chronological sequence of case events.



Linked Entities

Display associated wallets, phone numbers, devices and other cases.



Add buttons for:



- Trace Funds.

- Create Hold Request.

- Add Evidence.

- Assign Investigator.

- Generate Evidence Report.



All buttons should work locally using mock data and UI state.



6. Fund Tracing Module



This is one of the most important parts of ARGUS.



Create an interactive transaction tracing workspace.



Main Interface



Include:



- Case selector.

- Transaction ID search.

- Wallet/account search.

- Institution filter.

- Date range filter.



Transaction Flow Graph



Build an interactive node-and-edge visualization.



Represent:



- Victim wallets.

- Recipient wallets.

- Intermediate wallets.

- Bank accounts.

- Cash-out points.

- Financial institutions.



Use different node styles to distinguish entity types.



Edges should represent money transfers.



Show:



- Transfer amount.

- Transaction timestamp.

- Institution.

- Transaction reference.



Allow users to:



- Click a node to inspect its details.

- Click an edge to inspect transaction details.

- Zoom and pan.

- Highlight the path from the original victim wallet to the latest known destination.

- Filter by transaction amount and date.

- Expand connected entities.



Display a transaction path summary:



Example:

Victim Wallet → MTN MoMo Wallet → Telecel Cash Wallet → Bank Account.



Show the total amount traced, amount remaining at known destinations, and amount with unknown destination status.



Do not imply that a simulated graph establishes actual ownership or proves criminal activity.



7. Hold Requests Module



Build a dedicated hold request management interface.



Hold Request Table



Columns:



- Request ID.

- Related Case.

- Destination Institution.

- Masked Account.

- Amount Requested.

- Priority.

- Date Submitted.

- Response Time.

- Status.



Statuses:



- Draft.

- Pending Approval.

- Submitted.

- Acknowledged.

- Action Taken.

- Rejected.

- Expired.



Hold Request Details



Include:



- Originating case.

- Suspected destination.

- Transaction references.

- Requested amount.

- Supporting evidence.

- Receiving institution.

- Request history.

- Response notes.



Create a structured hold request form.



The demo should simulate submission, acknowledgement and response updates. Clearly distinguish simulated requests from real institutional requests.



8. Recovery Monitoring



Create a recovery operations dashboard.



Show:



- Total reported amount.

- Amount traced.

- Amount held.

- Amount recovered.

- Amount unrecovered.

- Recovery rate.



Include a recovery funnel:



Reported → Traced → Hold Requested → Held → Recovered.



Add:



- Recovery performance by institution.

- Recovery performance by fraud category.

- Monthly recovery trends.

- Cases approaching critical recovery deadlines.



9. Network Intelligence



Build a graph-based intelligence interface.



Allow investigators to explore relationships between:



- Wallets.

- Phone numbers.

- Bank accounts.

- Devices.

- Transactions.

- Institutions.

- Fraud cases.



Include:



- Shared identifiers.

- Repeated transaction destinations.

- High-velocity transfers.

- Fan-in and fan-out patterns.

- Potential mule networks.

- Cross-case connections.



Show risk indicators with explanations.



Use fictional risk scores and clearly label them as analytical signals, not proof of wrongdoing.



10. Entity Explorer



Build an entity search interface.



Allow searching by:



- Wallet ID.

- Masked phone number.

- Account identifier.

- Transaction reference.

- Case ID.

- Device identifier.



Entity details should show:



- Entity type.

- Masked identifier.

- Associated institution.

- Linked transactions.

- Connected cases.

- Related entities.

- Risk signals.

- Activity timeline.



Use role-based mock visibility to demonstrate that institutions should not automatically see another institution's restricted customer information.



11. Shared Intelligence



Create a shared intelligence interface.



Display:



- Fraud indicators.

- Indicator category.

- Masked or HMAC-style identifier.

- Source institution.

- First observed date.

- Last observed date.

- Number of matching cases.

- Risk level.

- Intelligence status.



Include:



- Search and filtering.

- Add intelligence indicator modal.

- Indicator detail page.

- Simulated matching results.



Use mock identifiers. Do not implement real cryptographic hashing or claim the frontend performs privacy-preserving matching.



12. Institutions



Create an institutional directory.



Include fictional examples:



- MTN MoMo.

- Telecel Cash.

- AT Money.

- GCB Bank.

- Ecobank Ghana.

- Fidelity Bank.



Show:



- Institution name.

- Institution type.

- Active cases.

- Pending requests.

- Average response time.

- Recovery contribution.

- Connection status.



All integration statuses must be marked as simulated.



13. Reports & Analytics



Create a reporting interface with:



- Recovery performance reports.

- Fraud trend reports.

- Institutional response reports.

- Case resolution reports.

- Network intelligence reports.



Include date filters and downloadable mock CSV/PDF reports where practical.



14. Audit Logs



Display a chronological record of user actions:



- Case created.

- Evidence added.

- Case assigned.

- Transaction path inspected.

- Hold request drafted.

- Hold request status changed.

- Report generated.



Include:



- User.

- Action.

- Resource.

- Timestamp.

- Event description.



Use simulated audit records.



15. Settings



Create settings pages for:



- User profile.

- Organization profile.

- Role and permission demonstration.

- Notification preferences.

- Interface preferences.



No real authentication is required. Provide a demo user session.



16. Mock Data Requirements



Populate the entire application with consistent fictional Ghanaian demonstration data.



Use:



- GHS currency.

- Ghanaian-style masked phone numbers.

- Fictional transaction references.

- Realistic dates.

- Multiple fictional fraud cases.

- Multiple institutions.

- Interconnected transaction records.



Create at least:



- 20 fraud cases.

- 50 transactions.

- 15 wallet/account entities.

- 10 hold requests.

- 15 intelligence indicators.

- 30 audit events.



Ensure the same entities and transactions appear consistently across the case management, fund tracing, network intelligence and recovery modules.



Never use real customer data.



17. Technical Requirements



Use:



- React.

- TypeScript.

- Tailwind CSS.

- shadcn/ui.

- Lucide icons.

- Recharts for charts.

- React Flow for transaction and entity graphs.



Architecture:



- Reusable components.

- Separate pages for each module.

- Centralized mock data.

- Typed TypeScript interfaces.

- Local state management.

- Local mock service functions.

- Responsive layouts.



Do not implement:



- Backend APIs.

- Database connections.

- Real authentication.

- Real payment functionality.

- Real telco/bank integrations.

- Real hold or freeze operations.

- Actual customer data processing.



Persist demo changes using localStorage where appropriate.



18. Important Interaction Requirements



This must be a functional frontend prototype, not a collection of static screenshots.



Implement:



- Working sidebar navigation.

- Search and filters.

- Clickable case rows.

- Case detail pages.

- Interactive transaction graphs.

- Working modals and forms.

- Simulated hold request submission.

- Simulated status changes.

- Functional dashboard filters.

- Interactive charts.

- CSV export.

- Notifications and confirmation messages.



Use a consistent mock data layer so changes in one module are reflected in relevant modules.



Add a visible DEMO ENVIRONMENT — SIMULATED DATA indicator throughout the application.



19. Final Product Quality



The finished application should resemble a credible financial intelligence platform that could be demonstrated to:



- Ghanaian banks.

- MTN Ghana.

- Telecel Ghana.

- Fintech companies.

- Cyber Security Authority.

- Bank of Ghana.

- Financial crime investigation teams.



Prioritize the quality of the Command Center, Fund Tracing, Fraud Cases and Hold Requests modules.



Build the actual application, not just a landing page.



Make every major navigation item functional and ensure the application feels like one connected product.



Product tagline: TRACE THE MONEY. CONNECT THE INTELLIGENCE. ACCELERATE RECOVERY.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b57de257-c4cc-4eef-8c46-727945d0f485).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
