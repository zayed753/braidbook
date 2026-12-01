# BraidBook SaaS - Quick Start Guide

## 🚀 Getting Started

### 1. Database Setup (CRITICAL - Do This First!)

**You MUST run the database migration before testing:**

1. Go to your Supabase Dashboard: https://YOUR-PROJECT.supabase.co
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy the entire contents of: `supabase/migrations/20260123000000_production_schema.sql`
5. Paste into the SQL Editor
6. Click **Run** or press `Ctrl+Enter`
7. Verify success message appears

**Verify Tables Created:**
Run this query to check:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see these tables:
- appointments
- availability
- favorites
- notifications
- payments
- profiles
- reviews
- services

### 2. Create Test Accounts

#### Braider Account
1. Go to http://localhost:3000
2. Click "Work with us" in navbar
3. Sign up with email or social login
4. Complete braider onboarding:
   - Business name
   - Categories
   - Service locations
   - Address (if physical location)
5. You'll be redirected to `/dashboard/braider`

#### Customer Account
1. Open a new incognito/private window
2. Go to http://localhost:3000
3. Click "Log in" in navbar
4. Sign up with a different email
5. You'll be redirected to `/dashboard/customer`

### 3. Quick Feature Test

#### As Braider:
1. **Add a Service**:
   - Click Services icon in sidebar
   - Click "Add Service"
   - Fill in: Name, Duration, Price, Description
   - Save
   
2. **Update Settings**:
   - Click Settings icon
   - Go to "Booking Settings" tab
   - Set deposit percentage (e.g., 25%)
   - Save

#### As Customer:
1. **Search for Braider**:
   - Go to Home tab
   - Search for the braider you created
   
2. **Book Appointment**:
   - Click on braider
   - Select service
   - Choose date/time
   - Confirm booking

3. **Verify on Braider Dashboard**:
   - Switch back to braider account
   - Check calendar
   - Appointment should appear

---

## 🔍 Troubleshooting

### Issue: "No services found" or empty data

**Solution**: Database migration not run
- Follow step 1 above to run the migration

### Issue: "Authentication error" or redirect loops

**Solution**: Clear browser cache and cookies
```
1. Open DevTools (F12)
2. Go to Application tab
3. Clear Storage → Clear site data
4. Refresh page
```

### Issue: "Supabase connection error"

**Solution**: Check environment variables
```powershell
# Verify .env.local exists and contains:
Get-Content .env.local
```

Should show:
```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### Issue: Page not loading or blank screen

**Solution**: Check browser console
1. Press F12 to open DevTools
2. Go to Console tab
3. Look for errors (red text)
4. Share error messages for debugging

### Issue: Server not running

**Solution**: Restart dev server
```powershell
# Stop current server (Ctrl+C)
# Then restart:
npm run dev
```

---

## 📊 Verify Database Data

After testing, verify data was saved:

### Check Services
```sql
SELECT * FROM services;
```

### Check Appointments
```sql
SELECT 
  a.id,
  a.start_time,
  a.status,
  a.total_amount,
  a.deposit_amount,
  s.name as service_name
FROM appointments a
JOIN services s ON a.service_id = s.id;
```

### Check Profiles
```sql
SELECT 
  id,
  user_type,
  business_name,
  deposit_percentage
FROM profiles;
```

---

## 🎯 Critical Features to Test

### Priority 1 (Must Work)
- [ ] User signup/login
- [ ] Braider can add services
- [ ] Customer can search braiders
- [ ] Customer can book appointment
- [ ] Appointment appears on braider calendar

### Priority 2 (Important)
- [ ] Braider can update settings
- [ ] Customer can cancel appointment
- [ ] Customer can add favorites
- [ ] Customer can leave reviews
- [ ] All calendar views work

### Priority 3 (Nice to Have)
- [ ] All drawers/modals work
- [ ] Search functionality
- [ ] Performance insights
- [ ] Notifications

---

## 📱 Browser Testing

**Recommended Browsers:**
- Chrome (primary)
- Edge
- Firefox

**Test in:**
1. Desktop view (1920x1080)
2. Tablet view (768px width)
3. Mobile view (375px width)

---

## 🐛 Known Issues to Watch For

1. **Deposit Calculation**: Verify deposit_amount = total_amount * (deposit_percentage / 100)
2. **Time Zones**: Appointments should respect local timezone
3. **Concurrent Bookings**: Same time slot shouldn't be double-booked
4. **Profile Updates**: Changes should persist after page refresh

---

## ✅ Success Criteria

You'll know everything is working when:

1. ✅ Braider can create services and they appear in the list
2. ✅ Braider settings save and persist
3. ✅ Customer can find braiders via search
4. ✅ Customer can complete a booking
5. ✅ Booking appears on braider's calendar at correct time
6. ✅ Deposit amount is calculated correctly
7. ✅ Customer can view booking in "Appointments" tab
8. ✅ Customer can cancel booking
9. ✅ Cancelled booking updates status
10. ✅ Customer can leave review after appointment

---

## 🆘 Getting Help

If you encounter issues:

1. **Check the logs**:
   - Browser Console (F12)
   - Terminal where `npm run dev` is running
   - Supabase Dashboard → Logs

2. **Common fixes**:
   - Clear browser cache
   - Restart dev server
   - Re-run database migration
   - Check environment variables

3. **Report bugs with**:
   - What you were trying to do
   - What happened instead
   - Error messages (screenshot or copy/paste)
   - Browser and OS version

---

## 📚 Additional Resources

- **Full Testing Guide**: See `MANUAL_TESTING_GUIDE.md`
- **Database Schema**: See `supabase/migrations/20260123000000_production_schema.sql`
- **Supabase Dashboard**: https://YOUR-PROJECT.supabase.co
- **Local App**: http://localhost:3000

---

## 🎉 Ready to Test!

1. ✅ Database migration run
2. ✅ Dev server running (`npm run dev`)
3. ✅ Browser open to http://localhost:3000
4. ✅ Test accounts created

**Start with the Quick Feature Test above, then move to the comprehensive testing guide!**
