# BraidBook SaaS - Comprehensive Manual Testing Guide

## Prerequisites
1. **Database Migration**: Ensure the production schema has been applied
   - Go to Supabase SQL Editor: https://YOUR-PROJECT.supabase.co
   - Run the migration file: `supabase/migrations/20260123000000_production_schema.sql`
   - Verify all tables exist: profiles, services, appointments, payments, favorites, reviews, notifications

2. **Test Users**: Create test accounts
   - **Braider Account**: Sign up as a braider and complete onboarding
   - **Customer Account**: Sign up as a customer

3. **Dev Server**: Ensure running at http://localhost:3000

---

## 🎯 BRAIDER DASHBOARD TESTING

### Access
- Navigate to: http://localhost:3000/dashboard/braider
- Should redirect to login if not authenticated

### 1. Calendar Views

#### Day View
- [ ] Click "Day" in view dropdown
- [ ] Verify centered team member dropdown shows "Zayed Khan" with ChevronDown arrow
- [ ] Click team member dropdown → verify TeamMemberMenu appears with options
- [ ] Verify hours scroll from 00:00 to 23:00
- [ ] Verify current time indicator (red line) appears at correct time
- [ ] Click on a time slot → verify TimeSlotPopup appears with:
  - Add appointment
  - Group appointment
  - Blocked time

#### Week View
- [ ] Click "Week" in view dropdown
- [ ] Verify team member sidebar on left with avatar and ChevronDown
- [ ] Click team member → verify TeamMemberMenu appears
- [ ] Verify 7 day columns with dates
- [ ] Verify hours scroll vertically
- [ ] Verify current time indicator
- [ ] Click time slot → verify popup

#### 3-Day View
- [ ] Click "3 days" in view dropdown
- [ ] Verify same features as Week View but with 3 columns

#### Month View
- [ ] Click "Month" in view dropdown
- [ ] Verify calendar grid with all days of month
- [ ] Verify appointments appear on correct dates

### 2. Top Header

#### Logo & Setup Banner
- [ ] Verify BraidBook logo appears
- [ ] If profile incomplete, verify "Continue setup" banner shows

#### Search Icon
- [ ] Click search icon (magnifying glass)
- [ ] Verify SearchModal opens with:
  - Search input field
  - "Upcoming appointments" section
  - "Clients" section
- [ ] Type in search → verify filtering works
- [ ] Click outside → modal closes

#### Performance Insights Icon
- [ ] Click chart icon
- [ ] Verify PerformanceInsightsDrawer slides in from right
- [ ] Verify sections:
  - **Clients**: Total clients, New clients, Returning rate
  - **Chart**: Revenue visualization
  - **Revenue**: Total, Average booking
  - **Appointments**: Total, Completed, Cancelled
  - **Services**: Most popular service
- [ ] Click X or outside → drawer closes

#### Notifications Icon
- [ ] Click bell icon
- [ ] Verify NotificationsDrawer opens
- [ ] Verify tabs: Appointments, Reviews, Tips, Sales, Actions
- [ ] Click each tab → verify content switches
- [ ] Verify "Mark all as read" button
- [ ] Close drawer

#### User Avatar
- [ ] Click user avatar (top right)
- [ ] Verify UserMenu dropdown appears with:
  - Profile info (name, email)
  - "Your profile" option
  - "Settings" option
  - "Sign out" option
- [ ] Click "Sign out" → verify logout works

### 3. Calendar Header

#### Period Navigation
- [ ] Click left arrow → verify date goes back
- [ ] Click right arrow → verify date goes forward
- [ ] Verify current period displays correctly

#### View Type Dropdown
- [ ] Click view dropdown
- [ ] Verify options: Day, 3 days, Week, Month
- [ ] Select each → verify view changes

#### Filters Button
- [ ] Click "Filters" button
- [ ] Verify FiltersDrawer opens
- [ ] Test filter options
- [ ] Apply filters → verify calendar updates

#### Settings Button
- [ ] Click settings icon (gear)
- [ ] Verify SettingsDrawer opens with:
  - Zoom level controls
  - Quick actions toggles
- [ ] Adjust settings → verify changes apply

#### Waitlist Button
- [ ] Click "Waitlist" button
- [ ] Verify WaitlistDrawer opens
- [ ] Verify waitlist entries display

### 4. Sidebar Navigation

#### Calendar Icon
- [ ] Click Calendar icon
- [ ] Verify calendar view displays

#### Sales Icon (Dollar Sign)
- [ ] Click Sales icon
- [ ] Verify SalesDrawer slides out from LEFT
- [ ] Verify sales overview content
- [ ] Close drawer

#### Services Icon
- [ ] Click Services icon
- [ ] Verify navigates to ServicesPage
- [ ] **Test on ServicesPage**:
  - [ ] Click "Add Service" button
  - [ ] Fill in service details (name, duration, price, description)
  - [ ] Click "Add Service" → verify service appears in list
  - [ ] Click Edit on a service → verify edit form appears
  - [ ] Update service → verify changes save
  - [ ] Click Delete → verify confirmation → delete service
  - [ ] Verify service removed from list

#### Clients Icon
- [ ] Click Clients icon
- [ ] Verify navigates to ClientsPage
- [ ] **Test on ClientsPage**:
  - [ ] Verify client list displays on left
  - [ ] Click a client → verify details panel opens on right
  - [ ] Verify client info displays:
    - Name, email, phone
    - Total appointments
    - Total spent
    - Last appointment date
  - [ ] Verify appointment history for selected client

#### Settings Icon
- [ ] Click Settings icon
- [ ] Verify navigates to SettingsPage
- [ ] **Test on SettingsPage**:
  
  **Profile Tab**:
  - [ ] Verify current profile data loads
  - [ ] Update business name
  - [ ] Update bio
  - [ ] Update phone number
  - [ ] Click "Save Changes" → verify success message
  - [ ] Refresh page → verify changes persisted
  
  **Business Details Tab**:
  - [ ] Click "Business Details" tab
  - [ ] Update address
  - [ ] Update business hours
  - [ ] Save → verify persistence
  
  **Booking Settings Tab**:
  - [ ] Click "Booking Settings" tab
  - [ ] Update deposit percentage (e.g., 25%)
  - [ ] Toggle booking options
  - [ ] Save → verify persistence
  - [ ] Verify deposit percentage used in new bookings

### 5. Add Menu
- [ ] Click "+" button (if visible)
- [ ] Verify AddMenu dropdown with options:
  - Appointment
  - Group appointment
  - Blocked time
  - Sale
  - Quick payment
- [ ] Test adding each type

---

## 👤 CUSTOMER DASHBOARD TESTING

### Access
- Navigate to: http://localhost:3000/dashboard/customer
- Should redirect to login if not authenticated

### 1. Home Tab

#### Search Section
- [ ] Verify search bar displays
- [ ] Type braider name or service
- [ ] Verify search results appear
- [ ] Click on a braider → verify navigates to booking flow

#### Upcoming Appointments
- [ ] Verify "Your Upcoming Appointments" section
- [ ] If appointments exist, verify they display with:
  - Braider name
  - Service name
  - Date and time
  - Price
- [ ] Click "View All" → verify navigates to Appointments tab

#### Featured Braiders
- [ ] Verify "Featured Braiders" section
- [ ] Verify braider cards display with:
  - Avatar/image
  - Name
  - Rating
  - Services offered
- [ ] Click on a braider → verify navigates to booking

### 2. Appointments Tab

#### Upcoming Appointments
- [ ] Click "Appointments" tab
- [ ] Verify upcoming appointments list
- [ ] For each appointment, verify:
  - Braider info
  - Service details
  - Date, time, duration
  - Price breakdown (deposit, total)
  - Status
- [ ] Click "Reschedule" → verify reschedule flow
- [ ] Click "Cancel" → verify confirmation → cancel appointment
- [ ] Verify cancelled appointment moves to past or updates status

#### Past Appointments
- [ ] Scroll to "Past Appointments" section
- [ ] Verify completed appointments display
- [ ] For appointments without reviews:
  - [ ] Click "Leave Review" button
  - [ ] Fill in rating (stars)
  - [ ] Write review comment
  - [ ] Submit → verify review saves
  - [ ] Verify "Leave Review" button changes to "View Review"

### 3. Favorites Tab

- [ ] Click "Favorites" tab
- [ ] Verify favorited braiders display
- [ ] For each favorite, verify:
  - Braider name
  - Avatar
  - Rating
  - Services
- [ ] Click heart icon → verify removes from favorites
- [ ] Click "Book Now" → verify navigates to booking
- [ ] Go to Home tab → click heart on a braider → verify adds to favorites

### 4. Profile Tab

- [ ] Click "Profile" tab
- [ ] Verify current profile info displays:
  - Name
  - Email
  - Phone
- [ ] Click "Edit Profile" or similar
- [ ] Update name
- [ ] Update phone number
- [ ] Save changes → verify success message
- [ ] Refresh page → verify changes persisted
- [ ] Click "Sign Out" → verify logout works

---

## 🔄 END-TO-END BOOKING FLOW (Customer → Braider)

### Customer Side
1. [ ] Login as customer
2. [ ] Search for a braider on Home tab
3. [ ] Click on braider card
4. [ ] Select a service
5. [ ] Choose date and time
6. [ ] Review booking details (price, deposit)
7. [ ] Confirm booking
8. [ ] Verify appointment appears in "Upcoming Appointments"

### Braider Side
1. [ ] Login as braider
2. [ ] Navigate to Calendar
3. [ ] Verify new appointment appears on calendar at correct time
4. [ ] Click on appointment → verify details
5. [ ] Verify deposit amount is correct (based on deposit_percentage setting)

---

## 🗄️ DATABASE VERIFICATION

### Check Data Persistence
After each major action, verify in Supabase:

1. **Services**: 
   - Table: `services`
   - Verify `profile_id` matches braider's profile

2. **Appointments**:
   - Table: `appointments`
   - Verify `braider_id`, `client_id`, `service_id` are correct
   - Verify `deposit_amount` calculated correctly
   - Verify `deposit_paid` status

3. **Profiles**:
   - Table: `profiles`
   - Verify `deposit_percentage` saves correctly
   - Verify `business_name`, `bio`, etc. update

4. **Favorites**:
   - Table: `favorites`
   - Verify customer_id and braider_id relationship

5. **Reviews**:
   - Table: `reviews`
   - Verify rating and comment save correctly

---

## 🐛 COMMON ISSUES TO CHECK

### Authentication
- [ ] Verify redirects work correctly (unauthenticated → login)
- [ ] Verify role-based access (braider can't access customer dashboard)
- [ ] Verify session persists on refresh

### Data Loading
- [ ] Verify loading states display
- [ ] Verify error states display if data fails to load
- [ ] Verify empty states display when no data

### UI/UX
- [ ] Verify all modals/drawers close properly
- [ ] Verify all forms validate input
- [ ] Verify success/error messages display
- [ ] Verify responsive design (resize browser)

### Performance
- [ ] Verify calendar renders quickly
- [ ] Verify no console errors in browser DevTools
- [ ] Verify no infinite re-renders

---

## 📝 TESTING CHECKLIST SUMMARY

### Critical Path Tests
- [ ] Braider can create/edit/delete services
- [ ] Braider can update settings (especially deposit_percentage)
- [ ] Customer can search and find braiders
- [ ] Customer can book an appointment
- [ ] Appointment appears on braider's calendar
- [ ] Customer can view/cancel appointments
- [ ] Customer can leave reviews
- [ ] Customer can add/remove favorites

### UI Component Tests
- [ ] All calendar views work (Day, Week, 3-day, Month)
- [ ] All drawers open/close correctly
- [ ] All menus display properly
- [ ] All navigation works
- [ ] All icons are visible and clickable

### Data Persistence Tests
- [ ] Services persist in database
- [ ] Settings persist in database
- [ ] Appointments persist in database
- [ ] Reviews persist in database
- [ ] Favorites persist in database

---

## 🚀 NEXT STEPS AFTER TESTING

1. **Document Bugs**: Create a list of any issues found
2. **Prioritize Fixes**: Categorize as Critical, High, Medium, Low
3. **Test Again**: After fixes, re-test affected features
4. **Performance Optimization**: If everything works, optimize load times
5. **Production Readiness**: Prepare for deployment

---

## 📞 SUPPORT

If you encounter issues:
1. Check browser console for errors (F12)
2. Check Supabase logs for database errors
3. Check terminal for server errors
4. Verify environment variables are set correctly
5. Verify database migration ran successfully
