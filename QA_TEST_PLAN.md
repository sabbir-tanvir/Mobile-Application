# TurfSlot Mobile Application — Full QA Test Plan & Route-by-Route Test Cases

**App:** `TurfSlot` (`Mobile-Application`, Expo SDK 52 / Expo Router)  
**Android Package / iOS Bundle ID:** `com.nivrosys.turfslot`  
**Target API Base URL:** `https://turfslotapi.rumon.top/api` (configured in `Mobile-Application/.env`)  
**Scope:** Every route in `Mobile-Application/app/**`, role-based access control (RBAC), UI/theming, API integration, and end-to-end business workflows.

---

## 1. QA Strategy & Phase Gate Criteria

### 1.1 Objectives
1. Verify **100% of Expo Router routes** render cleanly in both **Light** and **Dark** themes without crashes, layout clipping, or unhandled rejections.
2. Verify **CRUD & Business Logic** across Bookings, Partial Payments, Turfs, POS/Inventory/Orders, Tournaments, Accounting/Ledger, Partners, Reports, and Users.
3. Verify **Role-Based Access Control (RBAC)** for all roles (`admin`, `partner`, `staff`, `customer` / `user`).
4. Verify **API & Data Synchronization** (Taka vs Poisha conversions, snake_case ↔ camelCase transformation, React Query cache invalidation).

### 1.2 Pass / Exit Criteria
- **Typecheck:** `cd Mobile-Application && npm run typecheck` exits `0` with 0 errors.
- **Server QA Suite:** `cd server && npm test` passes `100%` of test suites.
- **Route Coverage:** All `TC-*` cases across Routes `R-01` through `R-30` executed with `PASS`.
- **Zero P0/P1 Defects:** No crashes, wrong financial math (Poisha/Taka or Debit≠Credit), booking double-slot conflicts, or unauthorized data exposure.

---

## 2. Test Environment & Pre-Flight Setup

### 2.1 Pre-Flight Commands
Run before starting manual APK / device QA:

```bash
# 1. Verify TypeScript across all mobile routes and hooks
cd Mobile-Application
npm run typecheck

# 2. Verify backend QA & accounting test suite
cd ../server
npm test

# 3. Verify live API health & login endpoint
curl -s -X POST https://turfslotapi.rumon.top/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@turfslot.com","password":"admin123"}'
```

### 2.2 ERP Test Accounts Matrix

TurfSlot Mobile is an internal ERP — every account is an internal operator with one of 3 backend role tiers (`admin`, `partner`, `staff`):

| Display Role | Name | Email | Password | Backend `role` |
| :--- | :--- | :--- | :--- | :--- |
| Super Admin | Tanvir Rahman | `admin@turfslot.com` | `admin123` | `admin` |
| System Admin | System Admin | `admin@mail.com` | `00000000` | `admin` |
| Partner (60% Share) | Rafiqul Islam | `partner1@turfslot.com` | `partner123` | `partner` |
| Partner (40% Share) | Shahriar Ahmed | `partner2@turfslot.com` | `partner123` | `partner` |
| Manager | Arif Hossain | `manager@turfslot.com` | `staff123` | `staff` |
| Staff | Kamrul Hasan | `staff@turfslot.com` | `staff123` | `staff` |

### 2.3 Device & Build Matrix
- [ ] **Android APK** (`preview` build from `eas.json`) on physical Android device
- [ ] **Expo Go / Dev** (`npx expo start --go -c` in `Mobile-Application/`)
- [ ] **Themes tested:** `Light`, `Dark`, and `System`

---

## 3. Complete Route Inventory & Role Access Matrix

| ID | Route Path | Source File | Admin | Partner | Staff | Customer |
| :-- | :--- | :--- | :---: | :---: | :---: | :---: |
| R-01 | Root Layout & Auth Gate | `app/_layout.tsx` | ✅ | ✅ | ✅ | ✅ |
| R-02 | Not Found Fallback | `app/+not-found.tsx` | ✅ | ✅ | ✅ | ✅ |
| R-03 | Login | `app/(auth)/login.tsx` | Public | Public | Public | Public |
| R-04 | Register *(Hidden in Prod)* | `app/(auth)/register.tsx` | Public | Public | Public | Public |
| R-05 | Tabs Navigator | `app/(tabs)/_layout.tsx` | ✅ | ✅ | ✅ | ✅ |
| R-06 | Home / Dashboard | `app/(tabs)/index.tsx` | Admin View | Partner View | Staff View | Customer View |
| R-07 | Explore Turfs | `app/(tabs)/explore.tsx` | ✅ (+Add) | ✅ | ✅ | ✅ |
| R-08 | Create Tab Intercept | `app/(tabs)/create.tsx` | → R-12 | → R-12 | → R-12 | → R-12 |
| R-09 | Bookings & 24h Matrix | `app/(tabs)/bookings.tsx` | ✅ | ✅ | ✅ | ✅ |
| R-10 | Tournaments List *(Hidden Tab)* | `app/(tabs)/tournaments.tsx` | ✅ (+Create) | View | View | View |
| R-11 | Profile & Settings | `app/(tabs)/profile.tsx` | ✅ (All Hubs) | ✅ (Partner Hubs) | ✅ (Ops Hubs) | ✅ (No Hubs) |
| R-12 | Create Booking | `app/booking/create.tsx` | ✅ | ✅ | ✅ | ✅ |
| R-13 | Booking Details & Payments | `app/booking/[id].tsx` | ✅ (Full) | ✅ | ✅ (Full) | View/Pay/Cancel |
| R-14 | Turf Details | `app/turf/[id].tsx` | ✅ (+Edit) | ✅ | ✅ | ✅ |
| R-15 | Manage Turf (Add/Edit/Delete) | `app/turf/manage.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-16 | Payments Hub | `app/payments/index.tsx` | ✅ (Full Audit) | 🔒 Blocked | ✅ (Record Only) | 🔒 Blocked |
| R-17 | Customer CRM Directory | `app/customers/index.tsx` | ✅ | ✅ | ✅ | ⚠️ Guard check |
| R-18 | Customer Profile by Phone | `app/customers/[phone].tsx` | ✅ | ✅ | ✅ | ⚠️ Guard check |
| R-19 | Sales POS Register | `app/pos/index.tsx` | ✅ | 🔒 Blocked | ✅ | 🔒 Blocked |
| R-20 | POS Products Inventory | `app/pos/products.tsx` | ✅ (CRUD) | View Only | View Only | View Only |
| R-21 | POS Orders Audit | `app/pos/orders.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-22 | Create Tournament | `app/tournament/create.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-23 | Tournament Details & Brackets | `app/tournament/[id].tsx` | ✅ (Full) | View | View | View |
| R-24 | Financial Accounting Hub | `app/accounting/index.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-25 | Chart of Accounts | `app/accounting/accounts.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-26 | Business Expenses | `app/accounting/expenses.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-27 | Manual Incomes | `app/accounting/incomes.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-28 | General Ledger | `app/accounting/ledger.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-29 | Partner Management | `app/partners/index.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-30 | Partner Share Reallocation | `app/partners/reallocate.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-31 | Partner Audit History | `app/partners/history.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |
| R-32 | Financial Reports & P&L | `app/reports/index.tsx` | ✅ (All 4 tabs) | ✅ (P&L + Shares) | 🔒 Blocked | 🔒 Blocked |
| R-33 | User Access & Roles | `app/users/index.tsx` | ✅ | 🔒 Blocked | 🔒 Blocked | 🔒 Blocked |

---

## 4. Route-by-Route Test Cases

### Module 0: App Shell, Navigation & Global Chrome (`R-01`, `R-02`, `R-05`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R01-01 | `app/_layout.tsx` | Fresh install / cleared storage launch | Shows loading spinner briefly, then redirects to `/(auth)/login` | [ ] |
| TC-R01-02 | `app/_layout.tsx` | Relaunch app while valid token exists in SecureStore | Auto-authenticates to `/(tabs)` and silently calls `GET /auth/me` to refresh `user` (including `imageUrl`) | [ ] |
| TC-R01-03 | `app/_layout.tsx` | Trigger `401 Unauthorized` on any protected API call | Axios interceptor in `client.ts` invokes `logout()` and redirects back to `/(auth)/login` | [ ] |
| TC-R02-01 | `app/+not-found.tsx` | Navigate via deep link `turfslot://non-existent-route` | Renders **Page Not Found** screen; tapping **Go to Dashboard** navigates to `/(tabs)` | [ ] |
| TC-R05-01 | `app/(tabs)/_layout.tsx` | Inspect bottom tab bar & tap all 4 tabs + center `+` button | Shows `Home`, `Explore`, floating green `+` button (`→ /booking/create`), `Bookings`, `Profile`; `Tournaments` tab is hidden (`href: null`); haptic fires | [ ] |
| TC-R05-02 | Launcher & Splash | Install APK on Android and inspect home screen icon & splash | App launcher icon (`adaptive-icon.png`), splash (`splash-icon.png`), and icon display the TurfSlot black/neon logo without cropping | [ ] |

---

### Module 1: Authentication (`R-03`, `R-04`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R03-01 | `/(auth)/login` | Open Login screen in Light & Dark mode | Displays `logo.jpeg` (`64×64`), tagline, Email input, Password input, Sign In button; **Sign Up footer link is hidden** | [ ] |
| TC-R03-02 | `/(auth)/login` | Tap **Sign In** with empty email or empty password | Displays inline error: `"Please enter both email and password"` (no network call) | [ ] |
| TC-R03-03 | `/(auth)/login` | Type password and tap Eye / EyeOff icon on right | Toggles `secureTextEntry` between masked dots and plain text cleanly | [ ] |
| TC-R03-04 | `/(auth)/login` | Submit wrong password (`admin@turfslot.com` / `wrongpass`) | Shows inline server error banner (401), does **not** trigger global logout loop, stops loading spinner | [ ] |
| TC-R03-05 | `/(auth)/login` | Submit inactive/suspended user credentials | Server rejects with `401 Invalid credentials`; inline error displayed | [ ] |
| TC-R03-06 | `/(auth)/login` | Submit valid admin credentials (`admin@turfslot.com` / `admin123`) | Calls `POST /api/auth/login`, stores token & user, redirects to `/(tabs)`, and `GET /auth/me` hydrates `imageUrl` | [ ] |
| TC-R04-01 | `/(auth)/register` | Verify signup link cannot be reached from Login UI | No clickable "Sign Up" button is visible in production Login screen | [ ] |
| TC-R04-02 | `/(auth)/register` | *(If directly opened via deep link)* Inspect registration payload | Note: `register.tsx` currently sends `name` instead of `fullName`; fix before un-hiding in future release | [ ] |

---

### Module 2: Main Tabs — Home, Explore, Bookings, Tournaments, Profile (`R-06`–`R-11`)

#### R-06: Home / Dashboard (`app/(tabs)/index.tsx`)
| TC ID | Role | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R06-01 | All | Inspect top header | Displays `logo.jpeg` (`28×28`), role badge, user's full name, and circular `UserAvatar` on top right | [ ] |
| TC-R06-02 | All | User has `imageUrl` vs `imageUrl` is empty/broken | Shows user's photo when `imageUrl` is valid; shows green `User` profile icon (`lucide-react-native`) when empty or on load error | [ ] |
| TC-R06-03 | All | Tap top-right `UserAvatar` | Navigates to `/(tabs)/profile` | [ ] |
| TC-R06-04 | All | Pull down to refresh | Triggers `refetchTurfs`, `refetchBookings`, `refetchTournaments` (and `refetchReport` for admin/partner) | [ ] |
| TC-R06-05 | `admin` | Verify `AdminDashboardView` | Shows Executive banner, 4 KPIs (`Net Profit`, `Total Revenue`, `Cash on Hand`, `Receivables` converted from Poisha `/ 100`), `RevenueChart`, 3 stat pills, 10 Quick Management Actions, and Live Reservation Feed (up to 4 items) | [ ] |
| TC-R06-06 | `admin` | Tap all 10 Quick Management Action buttons | Each navigates to its exact route (`/booking/create`, `/turf/manage`, `/payments`, `/customers`, `/accounting`, `/partners`, `/pos`, `/(tabs)/tournaments`, `/users`, `/reports`) | [ ] |
| TC-R06-07 | `partner` | Verify `PartnerDashboardView` | Shows Stakeholder banner with `% Share` badge, `My Dividend & Profit Summary` (`Gross Share`, `Total Paid Out`, `Outstanding`), `BookingHeatmap`, recent matches | [ ] |
| TC-R06-08 | `staff` | Verify `StaffDashboardView` | Shows Front Desk banner, `Today's Matches` count, `Unpaid Dues` count & Taka sum, Quick Actions (`+ Walk-in Booking`, `Payments`, `Players`, `Sales POS`) | [ ] |
| TC-R06-09 | `customer` | Verify `CustomerDashboardView` | Shows `Reserve Your Turf Slot` CTA (`→ explore`), `My Next Upcoming Game` card (if upcoming booking exists), and up to 3 `Featured Grounds` (`→ /turf/[id]`) | [ ] |

#### R-07: Explore Turfs (`app/(tabs)/explore.tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R07-01 | Load Explore tab as `admin` vs non-admin (`staff`/`customer`) | `+ Add Pitch` button visible **only** for `admin`; tapping it opens `/turf/manage` | [ ] |
| TC-R07-02 | Search by turf name or location; tap clear `✕` | Filters `FlatList` live (case-insensitive); `✕` resets list | [ ] |
| TC-R07-03 | Tap category chips (`All`, `Football`, `Cricket`, `Badminton`, `Futsal`) | Filters turfs by `turf.type`; when empty, displays `"No turfs match your criteria"` empty card | [ ] |
| TC-R07-04 | Tap any `TurfCard` and test pull-to-refresh | Opens `/turf/[id]`; pull-to-refresh calls `GET /api/turfs` | [ ] |

#### R-09: Bookings & 24h Slot Matrix (`app/(tabs)/bookings.tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R09-01 | Default view (`24h Slot Matrix`) | Shows date navigator (`◀`, `Today`, `Tomorrow`, `▶`), turf filter chips (when >1 turf), and `BookingSlotTimeline` in 1.5h slots | [ ] |
| TC-R09-02 | Shift dates with `◀`, `▶`, `Today`, `Tomorrow` | Updates `selectedDate` (`YYYY-MM-DD`) and reflects bookings for that exact date | [ ] |
| TC-R09-03 | Tap an **empty slot** on `BookingSlotTimeline` | Navigates to `/booking/create?turfId=...&date=...&startHour=...` prefilled | [ ] |
| TC-R09-04 | Tap an **occupied slot** on `BookingSlotTimeline` | Navigates to `/booking/[id]` for that reservation | [ ] |
| TC-R09-05 | Switch to `Reservations List` and test search + tabs (`All`, `Upcoming`, `Partial Due`, `Completed`) | Searches by customer name/phone/turf name; status tabs accurately filter (`confirmed`/`pending`, `partial`/`unpaid`, `completed`/`cancelled`) | [ ] |
| TC-R09-06 | Tap `+ Book Slot` button in header | Navigates to `/booking/create` | [ ] |

#### R-10: Tournaments List (`app/(tabs)/tournaments.tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R10-01 | Navigate from Dashboard/Profile to `/(tabs)/tournaments` | Shows list of tournaments with entry fee, prize pool, `teams / maxTeams`, and roster `% Filled` progress bar | [ ] |
| TC-R10-02 | Verify `+ Create` button visibility | Visible for `admin` and `staff`; hidden for `partner` and `customer` | [ ] |
| TC-R10-03 | Test search input & status chips (`All`, `Active`, `Upcoming`, `Completed`) | Filters correctly; `Active` matches `registration_open` and `in_progress` | [ ] |
| TC-R10-04 | Tap tournament card | Navigates to `/tournament/[id]` | [ ] |

#### R-11: Profile & Settings (`app/(tabs)/profile.tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R11-01 | Inspect user header card | Displays `UserAvatar` (`size="lg"` — user image if present, else `User` icon), full name, email, role badge; **no Server Connection card shown** | [ ] |
| TC-R11-02 | Switch App Appearance (`Light` / `Dark` / `System`) | Theme switches immediately across all screens and persists across app restarts (`theme.store.ts`) | [ ] |
| TC-R11-03 | Verify Account Profile & Permissions sections | Shows Full Name, Email, Assigned Role, and role-specific permissions checklist | [ ] |
| TC-R11-04 | Verify Management Hubs links for `admin` / `partner` / `staff` / `customer` | Admin sees all 10 hubs; Partner/Staff see appropriate hubs (Admin-only hubs hidden); Customer sees no Management Hubs *(also verify `role="user"` behavior)* | [ ] |
| TC-R11-05 | Tap **Sign Out** | Clears `token` and `user` from storage and replaces route with `/(auth)/login` | [ ] |

---

### Module 3: Booking Flow & Partial Payments (`R-12`, `R-13`)

#### R-12: Create Booking (`app/booking/create.tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R12-01 | Open via `+` tab, Turf `Book Now`, or Timeline empty slot | Params (`turfId`, `date`, `startHour`) pre-populate properly; defaults to first turf and `today` when omitted | [ ] |
| TC-R12-02 | Test dynamic rate calculation across Base, Peak (`peakHoursStart`–`peakHoursEnd`), and Night (`>= 20`) hours + Durations (`1.5`, `3`, `4.5` hrs) | `Total Price` updates accurately (`hourlyRate * 1.5` per slot) | [ ] |
| TC-R12-03 | Select an already booked slot or duration overlapping an existing non-cancelled booking | Booked start slot shows `Booked` (disabled); overlapping multi-hour duration triggers red conflict banner and disables submit button | [ ] |
| TC-R12-04 | Validation: empty Customer Name / Phone or `advanceAmount > totalPrice` | Displays inline error without submitting API request | [ ] |
| TC-R12-05 | Submit full payment (`advanceAmount == totalPrice`) vs partial advance (`0 < advance < totalPrice`) vs zero advance (`0`) | `POST /api/bookings` returns 201; redirects to `/booking/[id]` with accurate `paymentStatus` (`paid`, `partial`, `unpaid`) and `paymentHistory` entry | [ ] |
| TC-R12-06 | Test all 5 payment channels (`bKash`, `Nagad`, `Rocket`, `Cash`, `Card`) + optional `txnId` | Payload sends selected method & `txnId` properly | [ ] |

#### R-13: Booking Details (`app/booking/[id].tsx`)
| TC ID | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-R13-01 | Open valid booking vs invalid booking ID | Valid ID loads turf, date, slot window, customer, payment summary & history; invalid ID shows **Booking Not Found** + back button | [ ] |
| TC-R13-02 | Open payment form on partial/unpaid booking | `Pay Remaining Balance` pre-fills `payAmount` with `remainingBalance` (`totalPrice - paidAmount`) | [ ] |
| TC-R13-03 | Submit payment `<= 0` or `> remainingBalance` | Shows inline validation error; blocks API call | [ ] |
| TC-R13-04 | Submit partial installment, then final remaining installment | Updates `paidAmount`, appends to `Payment Transactions`, changes badge `partial` → `paid`, hides CTA when `remainingBalance == 0` | [ ] |
| TC-R13-05 | As `staff`/`admin`, tap `✓ Confirm Reservation` (on `pending`) and `⚽ Mark Match Completed` (on `confirmed`) | Calls `PUT /api/bookings/:id` and updates status badge; buttons hidden for `customer` | [ ] |
| TC-R13-06 | Tap `Cancel Reservation` and confirm dialog | Calls cancel endpoint, sets status to `cancelled`, frees the time slot in `BookingSlotTimeline` | [ ] |

---

### Module 4: Turf Details & Management (`R-14`, `R-15`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R14-01 | `/turf/[id]` | Open valid turf vs invalid ID | Shows hero image (or `⚽` fallback), type/status badges, rates (`Base`, `Peak`), operating hours, `AmenityList`, description, and `Book Now` CTA | [ ] |
| TC-R14-02 | `/turf/[id]` | Check `Edit ⚙️` button as `admin` vs non-admin | Visible only for `admin`; tapping opens `/turf/manage?id=<turfId>` | [ ] |
| TC-R14-03 | `/turf/[id]` | Tap `Book Now` | Navigates to `/booking/create?turfId=...&turfName=...` | [ ] |
| TC-R15-01 | `/turf/manage` | Validation: submit empty name or `basePrice <= 0` | Displays inline validation error | [ ] |
| TC-R15-02 | `/turf/manage` | Create new pitch (type, size, location, imageUrl, status, base/peak/night rates, hours, amenities) | `POST /api/turfs` returns 201; new pitch appears in `/explore` | [ ] |
| TC-R15-03 | `/turf/manage?id=` | Edit existing pitch and save | Pre-populates all fields including amenities; `PUT /api/turfs/:id` persists changes | [ ] |
| TC-R15-04 | `/turf/manage?id=` | Tap Delete Turf and confirm | `DELETE /api/turfs/:id` removes turf and redirects to `/(tabs)/explore` | [ ] |

---

### Module 5: Payments Hub (`R-16`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R16-01 | `/payments` | Open Payments Hub | KPI cards show `Total Collected` (`status === "completed"`) and `Pending Dues` (`status === "pending"`) | [ ] |
| TC-R16-02 | `/payments` | Search by customer name, phone, or `transactionId` + filter channel (`bkash`..`card`) + status (`completed`, `pending`, `refunded`) | List updates accurately across combined filters | [ ] |
| TC-R16-03 | `/payments` | Open `+ Record` modal, submit invalid/zero amount | Inline error `"Please enter a valid amount"` | [ ] |
| TC-R16-04 | `/payments` | Record manual payment (standalone AND linked to a booking) | `POST /api/payments` creates payment; linked booking updates `paidAmount` / `paymentStatus` | [ ] |
| TC-R16-05 | `/payments` | Tap a payment item | Opens `DigitalReceiptModal` with transaction details & print/share actions | [ ] |

---

### Module 6: Customer CRM (`R-17`, `R-18`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R17-01 | `/customers` | Open Customer CRM | Displays KPI cards (`Total Players`, `Avg. Matches`, `Total Spend`) aggregated from bookings | [ ] |
| TC-R17-02 | `/customers` | Filter by Tier (`all`, `VIP`, `Regular`, `New`) and search by name/phone | Filters customer list accurately | [ ] |
| TC-R17-03 | `/customers` | Tap Call button (`tel:`) and tap Customer Card | Launches native dialer (or alert fallback on simulator); card tap navigates to `/customers/[phone]` | [ ] |
| TC-R18-01 | `/customers/[phone]` | Open valid phone vs unknown phone | Valid phone shows initials avatar, tier badge, stats, Call & SMS actions, and past booking cards (`→ /booking/[id]`); unknown shows **Customer Not Found** | [ ] |

---

### Module 7: Retail POS, Inventory & Orders (`R-19`–`R-21`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R19-01 | `/pos` | Open `/pos` as `customer` or `partner` | Renders **Staff Access Only** lock screen with button to Product Catalog / Dashboard | [ ] |
| TC-R19-02 | `/pos` | Open `/pos` as `staff` or `admin` | Shows Cashier badge, search, category chips, product grid; `Orders` icon shown for `admin` only | [ ] |
| TC-R19-03 | `/pos` | Tap out-of-stock product (`stock <= 0`) | Shows `"Out of Stock"` alert; does not add to cart | [ ] |
| TC-R19-04 | `/pos` | Add in-stock item and tap `+` beyond available `product.stock` | Alerts `"Stock Limit"` and caps quantity at `product.stock` | [ ] |
| TC-R19-05 | `/pos` | Open Cart modal, adjust qty (`+`/`-`/remove), leave customer blank (walk-in) or enter details, select method, checkout | `POST /api/orders` succeeds, product stock decrements on server, cart clears, Success modal shows invoice with **Print** & **Share PDF** | [ ] |
| TC-R20-01 | `/pos/products` | Open as `staff` / `customer` and attempt Add or Edit | Shows `"Restricted"` alert blocking non-admin edits | [ ] |
| TC-R20-02 | `/pos/products` | As `admin`, create, edit, and delete a product; verify low-stock KPI count | `POST`/`PUT`/`DELETE /api/products` succeed; low-stock counter & inventory valuation update accurately | [ ] |
| TC-R21-01 | `/pos/orders` | Open `/pos/orders` as `staff` / `partner` / `customer` vs `admin` | Non-admin sees **Admin Access Required**; `admin` sees revenue KPI, order list, search & status filters | [ ] |
| TC-R21-02 | `/pos/orders` | As `admin`, tap `Mark Delivered` and test Print / Share PDF invoice | `PUT /api/orders/:id` updates status to `delivered`; invoice PDF opens print/share sheet | [ ] |

---

### Module 8: Tournaments (`R-22`, `R-23`)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R22-01 | `/tournament/create` | Submit empty Title or no Venue selected | Shows inline validation errors | [ ] |
| TC-R22-02 | `/tournament/create` | Create tournament (`knockout`/`league`/`group_stage`, `maxTeams`, `entryFee`, `prizePool`, dates, rules) | `POST /api/tournaments` returns 201 and redirects to `/tournament/[id]` | [ ] |
| TC-R23-01 | `/tournament/[id]` | Open valid vs invalid tournament ID | Valid renders hero card, 4 stat cards, 3 tabs (`Teams`, `Brackets`, `Rules & Info`); invalid shows **Tournament Not Found** | [ ] |
| TC-R23-02 | `/tournament/[id]` | `Teams` tab (`TeamManager`): register new team, toggle `paid` status, remove team, and test `maxTeams` capacity lock | `PUT /api/tournaments/:id` updates `teams` JSON array, `Fees Collected` updates live, blocks registration once `teams.length >= maxTeams` | [ ] |
| TC-R23-03 | `/tournament/[id]` | `Brackets` tab & `Rules & Info` tab | Renders `BracketVisualizer` for registered teams; displays custom rules or default regulations | [ ] |
| TC-R23-04 | `/tournament/[id]` | Tap `Share`, Admin Status badge dropdown (`upcoming`..`cancelled`), and Admin `Delete 🗑️` | Share sheet opens; Admin can change status and delete tournament (`→ /(tabs)/tournaments`); non-admin cannot change status or delete | [ ] |

---

### Module 9: Financial Accounting & General Ledger (`R-24`–`R-28` — Admin Only)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R24-01 | `/accounting` | Open `/accounting` as `partner`, `staff`, or `customer` | Shows **Admin Access Required** lock screen; **no** `/accounts`/`/expenses`/`/incomes`/`/ledger` API calls fired | [ ] |
| TC-R24-02 | `/accounting` | Open as `admin` | Shows `Incomes`, `Expenses`, `Net Flow` (Poisha `/ 100`), 4 module cards, and up to 3 recent journal entries | [ ] |
| TC-R25-01 | `/accounting/accounts` | Guard check for non-admin; search & filter by type (`asset`..`expense`) as `admin` | Non-admin blocked; admin filters Chart of Accounts accurately | [ ] |
| TC-R25-02 | `/accounting/accounts` | Add account with mismatched prefix (e.g., `type="expense"` with code `"1099"`) vs valid prefix (`"6099"`) | Blocks wrong prefix (`Code for expense must start with digit '6'`); valid prefix creates account via `POST /api/accounts` | [ ] |
| TC-R26-01 | `/accounting/expenses` | Guard check for non-admin; log valid expense in Taka (e.g., `৳1500`) | Sends `amount: 150000` (Poisha), creates expense & posts balanced journal entry, updates total | [ ] |
| TC-R26-02 | `/accounting/expenses` | Delete an expense with confirmation | `DELETE /api/expenses/:id` removes expense & refreshes list | [ ] |
| TC-R27-01 | `/accounting/incomes` | Guard check for non-admin; log manual income (e.g., `৳5000`) & delete income | Sends `amount: 500000` (Poisha), updates total, posts balanced journal entry | [ ] |
| TC-R28-01 | `/accounting/ledger` | Guard check for non-admin; search & tap a journal entry | Expands debit/credit lines; for every entry, `sum(debits) === sum(credits)` | [ ] |

---

### Module 10: Partners & Profit Share (`R-29`–`R-31` — Admin Only)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R29-01 | `/partners` | Open `/partners` as `partner`, `staff`, or `customer` | Shows **Admin Access Required** lock screen | [ ] |
| TC-R29-02 | `/partners` | Create a new Partner and edit an existing Partner | `POST /api/partners` and `PUT /api/partners/:id` succeed; KPI cards update | [ ] |
| TC-R29-03 | `/partners` | Record a Partner Payout (`bank_transfer`/`cash`/`bkash`/`nagad`) | Sends Taka amount converted properly; updates payouts list and partner balances | [ ] |
| TC-R30-01 | `/partners/reallocate` | Guard check; set shares summing to `!= 10000` BP (e.g., `8000` BP) or omit audit reason | Validation blocks submit (`Total shares must equal 10,000 BP`) | [ ] |
| TC-R30-02 | `/partners/reallocate` | Adjust shares to sum exactly `10,000 BP` (100.00%) + enter reason + submit | `POST /api/partners/reallocate` succeeds and writes audit trail entry | [ ] |
| TC-R31-01 | `/partners/history` | Guard check; switch between `Payouts Log` and `Share History` tabs | Displays accurate historical payouts and equity reallocation audit logs | [ ] |

---

### Module 11: Executive Reports (`R-32` — Admin & Partner)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R32-01 | `/reports` | Open `/reports` as `staff` or `customer` | Shows **Access Restricted** lock screen | [ ] |
| TC-R32-02 | `/reports` | Open `/reports` as `partner` | Allowed! Can view `pnl` and `shares` tabs; `cash` & `receivables` queries do **not** run (`isAuthorized && isAdmin`) | [ ] |
| TC-R32-03 | `/reports` | Open `/reports` as `admin`; test periods (`monthly`, `weekly`, `daily`, `yearly`) across all 4 tabs (`pnl`, `cash`, `receivables`, `shares`) | Poisha values render in Taka (`/ 100`), period changes re-fetch reports, **Share Summary** opens native share sheet | [ ] |

---

### Module 12: User Access & Roles (`R-33` — Admin Only)

| TC ID | Route | Scenario & Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-R33-01 | `/users` | Open `/users` as `partner`, `staff`, or `customer` | Shows **Access Restricted** lock screen | [ ] |
| TC-R33-02 | `/users` | Filter by search, role (`all`/`admin`/`partner`/`staff`/`customer`), and status (`active`/`inactive`/`suspended`) | Filters user cards accurately | [ ] |
| TC-R33-03 | `/users` | Create user with invalid email or empty password vs valid payload | Inline validation blocks invalid input; valid creates user (`POST /api/users`) | [ ] |
| TC-R33-04 | `/users` | Edit user role/status (set `inactive`) & verify login blocked | Edited user with `status: "inactive"` receives `401` on login | [ ] |
| TC-R33-05 | `/users` | Attempt to delete own logged-in admin account (`YOU` badge) vs delete another user | Self-delete blocked (`"You cannot delete your own..."`); deleting another user prompts confirmation and removes user | [ ] |

---

## 5. End-to-End Integration Journeys (Pass All Together)

Run these cross-route user journeys sequentially to verify financial integrity and cache invalidation across the whole platform:

### Journey A — Booking Lifecycle, Partial Payments & Ledger Integrity
1. **Admin** creates a turf on `/turf/manage` (`Base 2000`, `Peak 3000`, `Night 2500`).
2. **Staff** opens `/(tabs)/bookings` → taps an empty evening slot → creates booking on `/booking/create` with `advanceAmount = 1000` (`bKash`).
3. Verify slot shows occupied on `/(tabs)/bookings` and attempt overlapping booking on `/booking/create` → **blocked by conflict check**.
4. Open `/booking/[id]` → pay remaining balance via `Cash` → verify `paymentStatus` flips `partial` → `paid` and `remainingBalance === 0`.
5. Mark booking completed → check `/customers` and `/customers/[phone]` reflect total spend & match count → check `/payments` shows both transactions → check `/accounting/ledger` has balanced `debit === credit` journal lines → check `/reports` P&L revenue reflects booking.

### Journey B — Retail POS & Inventory Sync
1. **Admin** creates a product on `/pos/products` (`stock: 5`, `price: 100`).
2. **Staff** opens `/pos`, adds 2 units to cart (verify `+` stops at 5), completes checkout (`Cash`).
3. Verify product `stock` is now `3` on `/pos/products`.
4. **Admin** opens `/pos/orders`, verifies order appears, marks `delivered`, and tests PDF invoice share.

### Journey C — Tournament Lifecycle
1. **Admin/Staff** creates a tournament (`maxTeams: 4`, `entryFee: 2000`) on `/tournament/create`.
2. Register 4 teams in `TeamManager`, toggle 2 teams as `paid`, verify `Fees Collected` = `৳4,000` and 5th team registration is blocked.
3. Open `Brackets` tab to confirm bracket seeding renders cleanly.
4. **Admin** changes status to `in_progress`, tests `Share`, then cleans up test tournament if needed.

### Journey D — Partner Equity & Payouts
1. **Admin** ensures 2 partners exist on `/partners`.
2. Opens `/partners/reallocate` → sets `6000` BP & `4000` BP (`10000` total) with audit reason → submits.
3. Logs in as **Partner** → checks `/(tabs)/index` (`PartnerDashboardView`) shows updated `% Share` and `/reports` shows accurate share breakdown.
4. **Admin** records a payout on `/partners` → verifies `/partners/history` logs both reallocation and payout.

---

## 6. Automated Test Results & Resolved Pre-QA Findings

### 6.1 Automated Execution Summary (2026-12-03)
- **TypeScript (`cd Mobile-Application && npm run typecheck`)**: **PASS** (`0` errors).
- **Expo Metro Bundle Exports (`Mobile-Application`)**:
  - **Android Hermes bundle (`npx expo export --platform android`)**: **PASS** (`2983` modules, `7.03 MB` `.hbc` + `assets/logo.jpeg`).
  - **Web bundle (`npx expo export --platform web`)**: **PASS** (`2664` modules, `4.2 MB` JS + `36.9 kB` CSS) + CORS preflight from `http://localhost:8085` → `https://turfslotapi.rumon.top/api` verified (`204`).
- **Automated Vitest QA & Contract Suites (`cd server && npm test`)**: **PASS** (`15` test files, `211 / 211` tests passed), including:
  - `server/tests/qa/erp-rbac-routes.test.js` (`7` tests covering all 6 ERP logins, `image_url` hydration, route RBAC across `admin` / `partner` / `staff`, and end-to-end financial journeys)
  - `server/tests/qa/mobile-routes-contract.test.js` (`10` tests covering all 34 route/layout files in `Mobile-Application/app/**`, `.env`/assets/UI checks, RBAC screen guards, booking/accounting/BP math, cross-platform alerts, FlatList scrollability, `<Image>` dimension bounds, half-hour time slots, and POS order normalization)
  - `server/tests/qa/m01`–`m15`, `mobile-utils.test.js`, `ledger-posting.test.js`, `profit-share.test.js`, `reporting.test.js`
- **Live Read-Only ERP API Smoke Test (`https://turfslotapi.rumon.top/api`)**: **PASS** across all 6 ERP logins (`admin@turfslot.com`, `admin@mail.com`, `partner1@turfslot.com`, `partner2@turfslot.com`, `manager@turfslot.com`, `staff@turfslot.com`), confirming expected `200` and `403` RBAC responses.
- **Live Chrome Browser Route-by-Route & Regression Verification (`http://localhost:8085` → `https://turfslotapi.rumon.top/api`)**: **PASS (100% of routes & 10/10 regression checks)**:
  - Verified Login (`64×64` logo, hidden Sign Up link, empty validation, password `Eye`/`EyeOff` toggle, invalid credentials banner, zero pre-auth `401` requests).
  - Verified all Super Admin routes: Dashboard (`28×28` logo, `UserAvatar`, KPIs, 7-day Revenue Chart unclipped), Explore, `/turf/[id]`, `/turf/manage`, Bookings (24h Slot Matrix & List), `/booking/[id]`, `/booking/create`, Tournaments, `/tournament/[id]` (Teams/Brackets/Rules tabs via 404 fallback), `/tournament/create`, `/payments`, `/customers`, `/customers/[phone]` (`Total Billed` subtitle), `/pos`, `/pos/products`, `/pos/orders`, `/accounting` + `/accounts` (with `Cogs` chip) + `/expenses` + `/incomes` + `/ledger` (balanced Dr/Cr lines), `/partners` + `/reallocate` + `/history`, `/reports` (all 4 periods & 4 tabs), `/users`, and Profile (`UserAvatar`, Light/Dark theme switch, no Server Connection card, Sign Out).
  - Verified Partner (`partner1@turfslot.com` — 60% Share): Partner Dashboard & Heatmap (`10:30PM-12:00AM`), scoped Profile hubs, `/reports` (`pnl` + `shares` with zero `403`s), and clean lock screens on `/accounting`, `/partners`, `/users` (zero `403 GET /api/users`), `/pos`, and `/payments`.
  - Verified Manager/Staff (`manager@turfslot.com`): Staff Dashboard, `/payments` Front-Desk collection card (zero `403 GET /api/payments`), `/pos` cashier terminal, and clean lock screens on `/pos/orders` (zero `403 GET /api/orders`), `/users` (zero `403 GET /api/users`), `/accounting` (`AdminAccessGuard` showing only `Back`), `/reports`, `/turf/manage`, and `/tournament/create`.

### 6.2 Resolved Items & Remaining Deployment Notes
1. **Resolved — `server/tests/qa/m11-reports.test.js` (`TC-M11-010`)**: Replaced hardcoded `"2026-11-25"` date with `new Date().toISOString().slice(0, 10)` so monthly P&L verification passes in any month.
2. **Resolved — Tournament Detail `404` (`/tournament/[id]`)**:
   - Added `getTournament` (`GET /api/tournaments/:id`) in `server/controllers/tournamentController.js` and `server/routes/tournamentRoutes.js`.
   - Added a client-side `404` list fallback in `Mobile-Application/src/api/tournaments.api.ts` so `/tournament/[id]` renders full details, Teams, Brackets, and Rules immediately even before the backend redeploy.
3. **Resolved — Unauthenticated `401` & Role-Restricted `403` Background Queries**:
   - Gated `useBookings` & `useBooking` (`src/hooks/queries/useBookings.ts`) on `isAuthenticated` so unauthenticated `/login` loads fire zero `401 GET /api/bookings` requests.
   - Gated `useUsers(undefined, isAdmin)` (`app/users/index.tsx`) and `useOrders(isAdmin)` (`app/pos/orders.tsx`) so Partner/Staff lock screens fire zero `403` background requests.
4. **Resolved — UI vs Server RBAC Alignment & Shared Lock Screen**:
   - `app/payments/index.tsx` & `src/hooks/queries/usePayments.ts`: Gated `GET /api/payments` on `isAdmin`, enabled front-desk payment recording for `staff`, and blocked non-admin/non-staff roles.
   - `app/(tabs)/tournaments.tsx`, `app/tournament/create.tsx`, `src/components/tournament/TeamManagerModal.tsx`, `app/turf/manage.tsx`: Enforced `isAdmin` guards matching server `authorize('admin')`.
   - Extracted `src/components/ui/AdminAccessGuard.tsx` across `/accounting/*` and `/partners/*` so only `partner` sees the `"View Financial Reports"` shortcut (hidden for `staff`).
   - `app/(tabs)/profile.tsx` & `app/(tabs)/index.tsx`: Normalized `"owner"` → `"admin"` and `"user"` → `"customer"`, and scoped Management Hubs per ERP role (`admin`, `partner`, `staff`).
5. **Resolved — UI & Rendering Malfunctions Audit**:
   - `src/components/dashboard/RevenueChart.tsx` & `app/(tabs)/index.tsx`: Fixed 100× under-scaled 7-day revenue chart (bookings store Taka, not Poisha), excluded cancelled bookings, added right-edge `endSpacing`, and switched `HomeScreen` from `useBookings({ limit: 10 })` to `useBookings()` so `RevenueChart`, `BookingHeatmap`, and `StaffDashboardView` reflect the complete dataset.
   - `app/pos/orders.tsx`: Normalized legacy Web/seed order items (`name` / `price` → `productName` / `unitPrice` / `subtotal`) so historical orders no longer display `"1x ৳0"`, and fixed `servedBy` (`user?.fullName || user?.name`).
   - `app/customers/[phone].tsx`: Fixed frozen vertical scrolling (`ScreenWrapper scrollable={false}` + `FlatList scrollEnabled={false}`) by moving profile cards into `FlatList`'s `ListHeaderComponent`, and updated `Lifetime Spend` subtitle to `"Total Billed"`.
   - `src/lib/date.ts`, `app/booking/[id].tsx`, `app/customers/[phone].tsx`, `BookingCard.tsx`, `BookingSlotTimeline.tsx`, `BookingHeatmap.tsx`, `app/booking/create.tsx`: Added shared `formatHourSlot` so 1.5-hour slots (`19.5`) render `"7:30 PM"` instead of `"19.5:00"`, and midnight (`24`) renders `"12:00 AM"`.
   - `app/+not-found.tsx`, `app/tournament/[id].tsx`, `app/_layout.tsx`, `app/(auth)/_layout.tsx`: Fixed hardcoded dark-only `text-white` / `bg-zinc-950` / `#09090b` styles that caused invisible white-on-white text or dark flashes in Light theme.
   - `app/booking/[id].tsx`, `app/pos/index.tsx`, `app/(tabs)/profile.tsx`, `app/customers/[phone].tsx`: Replaced all remaining raw `Alert.alert` calls with cross-platform `showAlert` / `showConfirm` from `@/lib/alerts` so alerts and booking cancellation work on Web as well as Android/iOS.
   - `src/components/turf/TurfCard.tsx` & `app/turf/[id].tsx`: Added explicit `style={{ width: "100%", height: "100%" }}` on `<Image>` tags so NativeWind v4 reliably bounds remote banner images.
   - `src/components/tournament/BracketVisualizer.tsx` & `src/components/dashboard/AdminDashboardView.tsx`: Fixed duplicate `"Semifinals"` column on 4-team knockout brackets and updated Admin Dashboard Bookings pill to display `{bookings.length} Total`.
6. **Pending Backend Redeploy**: Local `server/controllers/authController.js` (`image_url` on login) and `server/routes/tournamentRoutes.js` (`GET /api/tournaments/:id`) are ready for backend deployment to `https://turfslotapi.rumon.top/api`; both already have seamless client-side fallbacks (`GET /api/auth/me` and `tournamentsApi.list()`) active in `Mobile-Application`.
7. **Hidden Signup Route (`app/(auth)/register.tsx`)**: Commented out on Login for ERP production; if re-enabled later, change `name` to `fullName` to match `POST /api/auth/register`'s `full_name` requirement.
