// Demonstration data for the validation playground. Invented for this site: no real people.
// Defects are injected deliberately, one per marked row, so the expected result is known:
//   row 4  duplicate customer_id (critical, primary key)
//   row 5  invalid email
//   row 6  segment "enterprise " → fails (rules are case-sensitive) with a "standardise to Enterprise" fix
//   row 7  segment "Gold" → unexpected category
//   row 8  missing email (required)
//   row 9  signup_date in the future
//   row 10 date_of_birth after signup_date (business rule)
//   row 11 postcode "SW1A 1AAA" invalid
//   row 12 exact duplicate of row 4 (so also a duplicate customer_id)
//   row 13 marketing_opt_in "maybe" (not a boolean)
import type { RuleSet } from "./engine";

export const SAMPLE_CSV = `customer_id,first_name,last_name,email,phone,postcode,segment,signup_date,date_of_birth,marketing_opt_in
C000101,Amara,Okafor,amara.okafor@example.com,+44 20 7946 0101,SW1A 1AA,Consumer,2021-03-14,1990-06-02,true
C000102,Liam,Patel,liam.patel@example.org,07700 900102,M1 1AE,Small Business,2022-11-01,1985-01-19,false
C000101,Sofia,Rossi,sofia.rossi@example.com,07700 900103,EH1 1YZ,Enterprise,2020-07-22,1979-09-30,yes
C000104,Noah,Smith,noah.smith(at)example.com,07700 900104,B1 1AA,Consumer,2023-02-10,1999-12-12,no
C000105,Priya,Nair,priya.nair@example.com,07700 900105,LS1 4AP,enterprise ,2019-05-05,1988-04-21,true
C000106,Ethan,Jones,ethan.jones@example.com,07700 900106,CF10 1AA,Gold,2024-08-30,1992-02-14,false
C000107,Chloe,Brown,,07700 900107,G1 1XQ,Consumer,2022-01-09,2001-07-07,true
C000108,Omar,Haddad,omar.haddad@example.com,07700 900108,BS1 4DJ,Small Business,2031-01-01,1983-03-03,false
C000109,Grace,Williams,grace.w@example.com,07700 900109,NE1 7RU,Consumer,2018-04-12,2019-10-10,true
C000110,Kenji,Sato,kenji.sato@example.com,07700 900110,SW1A 1AAA,Enterprise,2021-09-19,1975-11-25,false
C000101,Sofia,Rossi,sofia.rossi@example.com,07700 900103,EH1 1YZ,Enterprise,2020-07-22,1979-09-30,yes
C000112,Mia,Kowalski,mia.k@example.com,07700 900112,L1 8JQ,Consumer,2023-06-06,1996-08-18,maybe
C000113,Lucas,Silva,lucas.silva@example.com,07700 900113,OX1 2JD,Small Business,2020-12-01,1987-05-29,true
`;

// Same structure and values as rulesets/customers.yaml in the repository, written as JSON.
export const SAMPLE_RULESET: RuleSet = {
  dataset: "customers",
  description: "Customer master data (synthetic demo).",
  primary_key: ["customer_id"],
  pass_threshold: 98,
  columns: {
    customer_id: { required: true, pattern: "C\\d{6,8}" },
    first_name: { required: true, max_length: 50 },
    last_name: { required: true, max_length: 50 },
    email: { required: true, format: "email", description: "Primary contact email" },
    phone: { format: "phone", severity: "low" },
    postcode: { format: "uk_postcode" },
    segment: { required: true, allowed_values: ["Consumer", "Small Business", "Enterprise"] },
    signup_date: { type: "date", required: true, min_date: "2015-01-01", not_in_future: true },
    date_of_birth: { type: "date", min_date: "1900-01-01", not_in_future: true },
    marketing_opt_in: { type: "boolean", required: true },
  },
  rules: [
    { type: "compare", id: "dob_before_signup", left: "date_of_birth", operator: "<", right: "signup_date", description: "date of birth must be before the signup date", severity: "high" },
  ],
};
