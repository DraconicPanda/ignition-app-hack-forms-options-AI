export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  priceType: string;
  billingMode: string;
  price: number;
  taxRate: string;
  activeServices: number;
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    "id": "1979675",
    "name": "Accounting services - Basic Annual Accounting Services (Annual revenue up to $100K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Preparation and lodgement of your Income Tax Return</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Access to our email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 100,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979676",
    "name": "Accounting services - Basic Annual Accounting Services (Annual revenue up to $1M)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Preparation and lodgement of your Income Tax Return</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Access to our email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 750,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979677",
    "name": "Accounting services - Basic Annual Accounting Services (Annual revenue up to $500K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Preparation and lodgement of your Income Tax Return</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Access to our email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 250,
    "taxRate": "Exempt",
    "activeServices": 1
  },
  {
    "id": "1979678",
    "name": "Accounting services - Budgeting & Forecasting services",
    "description": "<p>Detailed 12 month Forecast and Budget broken down month by month.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Cash Flow forecast for the period</li>\n\t<li>Income statement (Profit and Loss) forecast for the period</li>\n\t<li>Balance sheet forecast for the period</li>\n</ul>\n<p>This will be in a format suitable for presentation to your stakeholders or bank manager.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 170,
    "taxRate": "Exempt",
    "activeServices": 2
  },
  {
    "id": "1979679",
    "name": "Accounting services - Premium Review Annual Accounting Services (Annual revenue up to $100K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Monthly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>IRS Audit Support & CPA Defense</li>\n\t<li>Full Tax Projection & Planning Module</li>\n\t<li>Unlimited Access to our advice line</li>\n\t<li>Unlimited Phone, Email & CPA Meetings</li>\n\t<li>Free Online Accounting Software license</li>\n\t<li>Estimated Tax Payment Preparation</li>\n\t<li>Annual Corporation Renewal (state fees apply)</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 200,
    "taxRate": "Exempt",
    "activeServices": 3
  },
  {
    "id": "1979680",
    "name": "Accounting services - Premium Review Annual Accounting Services (Annual revenue up to $1M)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Monthly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>IRS Audit Support & CPA Defense</li>\n\t<li>Full Tax Projection & Planning Module</li>\n\t<li>Unlimited Access to our advice line</li>\n\t<li>Unlimited Phone, Email & CPA Meetings</li>\n\t<li>Free Online Accounting Software license</li>\n\t<li>Estimated Tax Payment Preparation</li>\n\t<li>Annual Corporation Renewal (state fees apply)</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 1000,
    "taxRate": "Exempt",
    "activeServices": 5
  },
  {
    "id": "1979681",
    "name": "Accounting services - Premium Review Annual Accounting Services (Annual revenue up to $500K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Monthly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>IRS Audit Support & CPA Defense</li>\n\t<li>Full Tax Projection & Planning Module</li>\n\t<li>Unlimited Access to our advice line</li>\n\t<li>Unlimited Phone, Email & CPA Meetings</li>\n\t<li>Free Online Accounting Software license</li>\n\t<li>Estimated Tax Payment Preparation</li>\n\t<li>Annual Corporation Renewal (state fees apply)</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 450,
    "taxRate": "Exempt",
    "activeServices": 6
  },
  {
    "id": "1979682",
    "name": "Accounting services - Quarterly Review Annual Accounting Services (Annual revenue up to  $500K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Quarterly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Quarterly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>Limited IRS Audit Support</li>\n\t<li>Free Accounting Software</li>\n\t<li>Access to our phone and email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 350,
    "taxRate": "Exempt",
    "activeServices": 7
  },
  {
    "id": "1979683",
    "name": "Accounting services - Quarterly Review Annual Accounting Services (Annual revenue up to $100K)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Quarterly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Quarterly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>Limited IRS Audit Support</li>\n\t<li>Free Accounting Software</li>\n\t<li>Access to our phone and email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 150,
    "taxRate": "Exempt",
    "activeServices": 8
  },
  {
    "id": "1979684",
    "name": "Accounting services - Quarterly Review Annual Accounting Services (Annual revenue up to $1M)",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Quarterly preparation of Annual Special Purpose Financial Reports including fixed asset schedule</li>\n\t<li>Quarterly Sales and Use Tax Returns (1 state, 1 location)</li>\n\t<li>Dividend Statements and Statutory Minutes</li>\n\t<li>Business Tax Return Preparation</li>\n\t<li>Personal Tax Return Preparation (1 Partner) – Basic 1040 plus Schedule A</li>\n\t<li>Limited IRS Audit Support</li>\n\t<li>Free Accounting Software</li>\n\t<li>Access to our phone and email advice line</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 900,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979685",
    "name": "Advisory services - General advisory services (CFO, Tax, Health Check, compliance, other )",
    "description": "<p>To assist you as advisors and consultants in business and taxation strategic planning.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Prepayments/accruals</li>\n\t<li>Assets registration</li>\n\t<li>Tax advice</li>\n\t<li>Financial and key KPIs advise</li>\n\t<li>Accounting software advice</li>\n\t<li>Bookkeeping advice</li>\n\t<li>Follow-up meetings</li>\n\t<li>email and telephone support</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 1500,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979686",
    "name": "Advisory services - Virtual CFO Services",
    "description": "<p>The CFO advisory services are an hybrid between CFO and Controller advisory services, to assist you in standard compliance & business strategic planning.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Oversee your accounting systems to ensure proper bookkeeping and reporting</li>\n\t<li>Monitor the financial health and well-being of the business</li>\n\t<li>Budgets and forecasts to help measure business performance</li>\n\t<li>Help managing and forecasting cash flow assumptions and needs</li>\n\t<li>Guidance in strategic planning relating to growth and expansion</li>\n\t<li>Financial insight and guidance on all company decisions and issues</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 4000,
    "taxRate": "Exempt",
    "activeServices": 1
  },
  {
    "id": "1979687",
    "name": "Auditing services - Audit Services",
    "description": "<p>To assist you with Tax, Accountant, Financial Auditing & Review.</p>\n<p>This includes:</p>\n<p><strong>Monthly Auditing of in-house bookkeeper’s work</strong></p>\n<ul>\n\t<li>Re-coding transactions as needed to update fund activity </li>\n\t<li>Review & Analyze Accounts Payable and Accounts Receivables </li>\n\t<li>Infoodle Financial Audit Verification to online accounting software </li>\n\t<li>Monthly Transfers Information between restricted, new savings and/or operating accounts (sent to in-house bookkeeper)</li>\n\t<li>Monthly detailed support for in-house bookkeeper: Review questions either via email, phone call or onsite visits  </li>\n</ul>\n<p><strong>Monthly Financial Statements</strong> </p>\n<ul>\n\t<li>Generate, analyze and audit transactions</li>\n\t<li>Prepare and review financial reports: Income statements and balance sheets, cash summary, budget variances, AR and AP Reports </li>\n</ul>\n<p><strong>Monthly Fund Activity Reports</strong></p>\n<ul>\n\t<li>Analyze fund activity, generate reports and update fund activity reports. Alert board members to any anomalies</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 400,
    "taxRate": "Exempt",
    "activeServices": 2
  },
  {
    "id": "1979688",
    "name": "Bookkeeping services - Bookkeeping Large (up to 500 transactions)",
    "description": "<p>Bookkeeping activities will be conducted on behalf of your business to ensure that all financial information is up to date.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly reconciliation of bank and credit card statements up to 500 transactions</li>\n\t<li>Monthly reconciliation accounts receivable and accounts payable up to 500 invoices</li>\n\t<li>Paperless Payables – Supplier invoices and receipts imported via online software</li>\n\t<li>Debtor reminders</li>\n\t<li>Maintain data feeds into your accounting software files</li>\n\t<li>Troubleshooting & support</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 550,
    "taxRate": "Exempt",
    "activeServices": 3
  },
  {
    "id": "1979689",
    "name": "Bookkeeping services - Bookkeeping Medium (up to 200 transactions)",
    "description": "<p>Bookkeeping activities will be conducted on behalf of your business to ensure that all financial information is up to date.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly reconciliation of bank and credit card statements up to 200 transactions</li>\n\t<li>Monthly reconciliation accounts receivable and accounts payable up to 200 invoices</li>\n\t<li>Paperless Payables – Supplier invoices and receipts imported via online software</li>\n\t<li>Debtor reminders</li>\n\t<li>Maintain data feeds into your accounting software files</li>\n\t<li>Troubleshooting & support</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 420,
    "taxRate": "Exempt",
    "activeServices": 4
  },
  {
    "id": "1979690",
    "name": "Bookkeeping services - Bookkeeping Small (up to 100 transactions)",
    "description": "<p>Bookkeeping activities will be conducted on behalf of your business to ensure that all financial information is up to date.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Monthly reconciliation of bank and credit card statements up to 100 transactions</li>\n\t<li>Monthly reconciliation accounts receivable and accounts payable up to 100 invoices</li>\n\t<li>Paperless Payables – Supplier invoices and receipts imported via online software</li>\n\t<li>Debtor reminders</li>\n\t<li>Maintain data feeds into your accounting software files</li>\n\t<li>Troubleshooting & support.</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 350,
    "taxRate": "Exempt",
    "activeServices": 6
  },
  {
    "id": "1979691",
    "name": "Other services - Company Entity Dissolution Services",
    "description": "<p>To assist the Company with its dissolution by completing the appropriate filings with state agencies to record the dissolution and follow-up through completion.</p>\n<p>This includes:</p>\n<ul>\n\t<li>File a dissolution form in the state the company incorporated and pay the dissolution fees</li>\n\t<li>File a dissolution form in the states the company registered to do business and pay the dissolution fees</li>\n\t<li>File a dissolution form in the IRS</li>\n\t<li>File your final tax returns on the federal and state level</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 800,
    "taxRate": "Exempt",
    "activeServices": 7
  },
  {
    "id": "1979692",
    "name": "Other services - Periodic Management Meetings",
    "description": "<p>Periodic planning meetings to discuss your accounts to date, business strategy, sales cash flow and profitability KPIs.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 165,
    "taxRate": "Exempt",
    "activeServices": 8
  },
  {
    "id": "1979693",
    "name": "Other services- New Company LLC Formation Services",
    "description": "<p>Preparation and filing of LLC or Corporation formation documents within the chosen state.</p>\n<p>This includes:</p>\n<ul>\n\t<li>Payment of State filing fee</li>\n\t<li>Obtaining a U.S. employer identification number (\"EIN\" or \"federal tax ID\") from IRS</li>\n\t<li>Providing U.S. tax advice with respect to entity type and jurisdiction, and checking name availability within the chosen state</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 700,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979694",
    "name": "Payroll services - Additional employee Bi-weekly Payroll (Add on)",
    "description": "<p>Bi-weekly Payroll service for additional employee.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 10,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979695",
    "name": "Payroll services - Additional employee Payroll Initial Setup (Add on)",
    "description": "<p>Initial Setup Payroll service for additional employee.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 10,
    "taxRate": "Exempt",
    "activeServices": 1
  },
  {
    "id": "1979696",
    "name": "Payroll services - Bi-weekly Payroll (Up to 20 employees)",
    "description": "<p>We will prepare your US payroll on a bi-weekly basis to meet US employment tax requirements. This includes:</p>\n<ul>\n\t<li>Calculate and process bi-weekly Payroll for up to 20 Employees, using a payroll software</li>\n\t<li>Calculate and track accrued vacation and sick time or other benefits</li>\n\t<li>Provide direct deposit for your employees</li>\n\t<li>Calculate federal and state payroll taxes based on the deposit frequency you have set up</li>\n\t<li>Preparation and filing of Quarterly 940 and 941 federal payroll reports</li>\n\t<li>Preparation and filing of State Unemployment Tax</li>\n\t<li>Preparation and filing of Federal Unemployment Tax</li>\n\t<li>Workers Compensation payroll reporting</li>\n\t<li>Online access to paychecks</li>\n\t<li>Prepare Forms W-2 and W-3, file electronically, and print duplicate copies as needed at year end</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 270,
    "taxRate": "Exempt",
    "activeServices": 2
  },
  {
    "id": "1979697",
    "name": "Payroll services - Bi-weekly Payroll (Up to 5 employees)",
    "description": "<p>We will prepare your US payroll on a bi-weekly basis to meet US employment tax requirements. This includes:</p>\n<ul>\n\t<li>Calculate and process bi-weekly Payroll for up to 10 Employees, using a payroll software</li>\n\t<li>Calculate and track accrued vacation and sick time or other benefits</li>\n\t<li>Provide direct deposit for your employees</li>\n\t<li>Calculate federal and state payroll taxes based on the deposit frequency you have set up</li>\n\t<li>Preparation and filing of Quarterly 940 and 941 federal payroll reports</li>\n\t<li>Preparation and filing of State Unemployment Tax</li>\n\t<li>Preparation and filing of Federal Unemployment Tax</li>\n\t<li>Workers Compensation payroll reporting</li>\n\t<li>Online access to paychecks</li>\n\t<li>Prepare Forms W-2 and W-3, file electronically, and print duplicate copies as needed at year end</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 100,
    "taxRate": "Exempt",
    "activeServices": 3
  },
  {
    "id": "1979698",
    "name": "Payroll services - Bi-weekly Payroll (Up to 50 employees)",
    "description": "<p>We will prepare your US payroll on a bi-weekly basis to meet US employment tax requirements. This includes:</p>\n<ul>\n\t<li>Calculate and process bi-weekly Payroll for up to 20 Employees, using a payroll software</li>\n\t<li>Calculate and track accrued vacation and sick time or other benefits</li>\n\t<li>Provide direct deposit for your employees</li>\n\t<li>Calculate federal and state payroll taxes based on the deposit frequency you have set up</li>\n\t<li>Preparation and filing of Quarterly 940 and 941 federal payroll reports</li>\n\t<li>Preparation and filing of State Unemployment Tax</li>\n\t<li>Preparation and filing of Federal Unemployment Tax</li>\n\t<li>Workers Compensation payroll reporting</li>\n\t<li>Online access to paychecks</li>\n\t<li>Prepare Forms W-2 and W-3, file electronically, and print duplicate copies as needed at year end</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 350,
    "taxRate": "Exempt",
    "activeServices": 4
  },
  {
    "id": "1979699",
    "name": "Payroll services - Payroll Initial Setup fee (Up to 5 employees)",
    "description": "<p>We will prepare your US payroll initial setup. This includes:</p>\n<ul>\n\t<li>Set up and configuration of your payroll software</li>\n\t<li>Employer set up, providing you access to the online to paychecks and W2's with user ID and password</li>\n\t<li>Enter all current employee information</li>\n\t<li>Enter and verify all payrolls and tax deposits that have occurred during the calendar year</li>\n\t<li>Setup earning and deduction schedules</li>\n\t<li>Setup remote access for payroll entry</li>\n\t<li>Application for state & local tax agencies as needed for new employers</li>\n\t<li>Initial payroll setup for employees and/or contractors</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 150,
    "taxRate": "Exempt",
    "activeServices": 5
  },
  {
    "id": "1979700",
    "name": "Reporting services- Financial & Management reporting",
    "description": "<p>Based on the information being entered and reconciled in an accounting software package.<br />\nWe will provide you with quarterly management accounts, in addition to your regular bookkeeping services, including the following:</p>\n<p>This includes:</p>\n<ul>\n\t<li>Income statements (Profit & Loss account)</li>\n\t<li>Cash summary</li>\n\t<li>Balance Sheet</li>\n\t<li>Accounts Receivables due and Aged Debtors details</li>\n\t<li>Accounts Payables due and Aged Creditors details</li>\n\t<li>A Board Report</li>\n\t<li>A contribution analysis report (by project and/or client)</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 350,
    "taxRate": "Exempt",
    "activeServices": 8
  },
  {
    "id": "1979701",
    "name": "Software subscription services - Cloud Accounting Software subscription",
    "description": "<p>Monthly software subscription provides you with access to an online accounting package.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 30,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979702",
    "name": "Software subscription services - Software suite subscription",
    "description": "<p>Monthly software suite subscription provides you with access to a suite of online tools:</p>\n<ul>\n\t<li>Accounting system</li>\n</ul>\n<p>Integrated with various apps working together to maximize workflow efficiency including:</p>\n<ul>\n\t<li>Document collection and management software to seamlessly sync your documents and their data with your accounting system. It turns your receipts, bills, and invoices into accurately coded, transactions with key data entered and source documents attached. Transactions are then auto-matched to the bank feed for one-click reconciliation and audit-proofing.</li>\n</ul>\n<ul>\n\t<li>Business payments system that digitizes your accounts payable and receivable process. Pay and get paid via ACH with full remittance information, store documents, and route bills for approval.</li>\n</ul>\n<ul>\n\t<li>Time tracking software that syncs up customers, jobs and employee info seamlessly online.</li>\n</ul>\n<ul>\n\t<li>Receipt and mileage tracking, expense reporting, and company card reconciliation software</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 150,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979703",
    "name": "Taxation services - 1040 Individual Income Tax Return",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. This includes:</p>\n<ul>\n\t<li>Preparation of your Individual Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 500,
    "taxRate": "Exempt",
    "activeServices": 1
  },
  {
    "id": "1979704",
    "name": "Taxation services - 1041 Trust Tax Return",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. Form 1041, U.S. Income Tax Return for Estates and Trusts. This includes:</p>\n<ul>\n\t<li>Preparation of your Trust Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 450,
    "taxRate": "Exempt",
    "activeServices": 2
  },
  {
    "id": "1979705",
    "name": "Taxation services - 1065 Partnership Tax Return",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. Form 1065 U.S. Return of Partnership Income with Schedules Form 565 Partnership Return of Income with Schedules Estimated Payment Schedules and Coupons. This includes:</p>\n<ul>\n\t<li>Preparation of your Partnership Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 800,
    "taxRate": "Exempt",
    "activeServices": 3
  },
  {
    "id": "1979706",
    "name": "Taxation services - 1120C Corporate Tax",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. Form 1120 U.S. Corporation Income Tax Return with Schedules Form 100 CA Corporation Franchise or Income Tax Return with Schedules Estimated Payment Schedules and Coupons. This includes:</p>\n<ul>\n\t<li>Preparation of your Corporate Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 900,
    "taxRate": "Exempt",
    "activeServices": 4
  },
  {
    "id": "1979707",
    "name": "Taxation services - 1120S Corporate Tax",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. Form 1120S U.S. Income Tax Return for an S Corporation with Schedules Form 100S CA S Corporation Franchise or Income Tax Return with Schedules Estimated Payment Schedules and Coupons. This includes:</p>\n<ul>\n\t<li>Preparation of your Corporate Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 1100,
    "taxRate": "Exempt",
    "activeServices": 5
  },
  {
    "id": "1979708",
    "name": "Taxation services - 990 Exempt Organization Tax Return",
    "description": "<p>To assist you in your legal obligation to file an annual tax return. Form 990, U.S. Return of Organization Exempt From Income Tax. This includes:</p>\n<ul>\n\t<li>Preparation of your Exempt Organization Tax Return</li>\n\t<li>Electronic filing of federal tax return to taxing authorities</li>\n\t<li>Electronic filing of state tax return to taxing authorities</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 750,
    "taxRate": "Exempt",
    "activeServices": 6
  },
  {
    "id": "1979709",
    "name": "Taxation services - Audit protection",
    "description": "<p>To assist you with Tax, Accountant, Financial Auditing & Review.</p>\n<p>*IRS/State Correspondence Response<br />\n*Tax ID Theft Fraud Remediation<br />\n*Worry Free IRS/State Audit Representation</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 100,
    "taxRate": "Exempt",
    "activeServices": 7
  },
  {
    "id": "1979710",
    "name": "Taxation services - General Tax Add-on package",
    "description": "<p>To assist you in additional tax services. This includes:</p>\n<ul>\n\t<li>Work papers for CPA are created based on CPA requirements and firm standards</li>\n\t<li>All information reviewed by secondary team member to ensure accuracy</li>\n\t<li>Additional copy provided to client upon request</li>\n\t<li>Personal Property Tax Return, if applicable</li>\n\t<li>1099 processing – includes electronic W9 requests, 1099 processing and form delivery to vendors, IRS and state electronic filing</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 200,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979711",
    "name": "Taxation services - Payroll services (Up to 5 employees)",
    "description": "<p>To assist you preparing the following tax forms for your approval and filing:</p>\n<ul>\n\t<li>Quarterly Form 941, Report of Federal Withholding, Social Security & Medicare</li>\n\t<li>Quarterly Report to the Department of Labor & Industries (Industrial Insurance)</li>\n\t<li>Quarterly Report to the Department of Employment Securities (State Unemployment)</li>\n\t<li>Annual Form 940, Report of Federal Unemployment</li>\n\t<li>Annual Forms W-2 and W-3, Report of wages to employees</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 100,
    "taxRate": "Exempt",
    "activeServices": 0
  },
  {
    "id": "1979712",
    "name": "Taxation services - Sales Tax",
    "description": "<p>To assist you in your sales return preparation. This includes:</p>\n<ul>\n\t<li>Data review and validation</li>\n\t<li>Return preparation and review</li>\n\t<li>Return submission (Electronic Filing)</li>\n\t<li>Payment remittance (check or electronic funds transfer)</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 250,
    "taxRate": "Exempt",
    "activeServices": 1
  },
  {
    "id": "1979713",
    "name": "Taxation services - Tax Planning & Advice",
    "description": "<p>Periodic planning meetings to discuss developments and to discuss tax saving opportunities.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 450,
    "taxRate": "Exempt",
    "activeServices": 2
  },
  {
    "id": "1979714",
    "name": "Training services - Software setup and training",
    "description": "<p>Software setup and training of software package. This includes:</p>\n<ul>\n\t<li>Set up of new account in Software</li>\n\t<li>Full software training for 2 hours with your team optionally recorded</li>\n</ul>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 600,
    "taxRate": "Exempt",
    "activeServices": 3
  },
  {
    "id": "1979715",
    "name": "Training services - Software training",
    "description": "<p>Training support during 2 hours with your team optionally recorded including training material.</p>",
    "priceType": "Fixed",
    "billingMode": "Automatic",
    "price": 400,
    "taxRate": "Exempt",
    "activeServices": 4
  }
];
