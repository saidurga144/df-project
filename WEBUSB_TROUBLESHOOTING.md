# WebUSB Device Connection Troubleshooting Guide

## "No compatible devices found" Error

This error occurs when the browser cannot find any Android devices that match the expected vendor IDs. Here's how to fix it:

### 1. Enable Developer Options on Android

**For Android 4.2 and newer:**
1. Go to **Settings** → **About Phone**
2. Tap **Build Number** 7 times
3. You'll see "You are now a developer!" message
4. **Developer Options** will now appear in Settings

### 2. Enable USB Debugging

1. Go to **Settings** → **Developer Options**
2. Turn on **USB Debugging**
3. If available, also enable:
   - **USB Debugging (Security Settings)**
   - **Install via USB**
   - **USB Verification**

### 3. Connect Device Properly

**USB Connection:**
- Use a **data cable** (not just charging cable)
- Try different USB ports on your computer
- Connect directly to computer (not through USB hub)

**USB Mode:**
- When you connect, select **File Transfer (MTP)** mode
- Or select **Developer Mode** if available
- Avoid **Charging Only** mode

### 4. Allow USB Debugging

When you connect your device:
1. A popup will appear on your Android device
2. It will say "Allow USB debugging?"
3. Check "Always allow from this computer"
4. Tap **OK**

### 5. Browser Requirements

**Supported Browsers:**
- ✅ Chrome (recommended)
- ✅ Edge (Chromium-based)
- ❌ Firefox (no WebUSB support)
- ❌ Safari (no WebUSB support)

**Connection Requirements:**
- ✅ HTTPS (secure connection)
- ✅ localhost (development)
- ❌ HTTP (not secure)

### 6. Test Your Setup

**Step 1: Check WebUSB Support**
```javascript
// Open browser console and run:
console.log('WebUSB supported:', !!navigator.usb);
console.log('Secure context:', window.isSecureContext);
```

**Step 2: Check Connected Devices**
```javascript
// In browser console:
navigator.usb.getDevices().then(devices => {
  console.log('Connected devices:', devices);
  devices.forEach(device => {
    console.log(`Device: ${device.productName}, Vendor: 0x${device.vendorId.toString(16)}`);
  });
});
```

**Step 3: Test Device Selection**
1. Click "Connect USB Device" button
2. If no devices appear, your device isn't properly configured
3. If devices appear but connection fails, it's a communication issue

### 7. Common Issues and Solutions

**Issue: Device appears but connection fails**
- Solution: Make sure USB debugging is allowed on device
- Try revoking USB debugging authorizations and reconnecting

**Issue: Device doesn't appear in list**
- Solution: Check if USB debugging is enabled
- Try different USB cable or port
- Restart ADB on computer: `adb kill-server && adb start-server`

**Issue: "Access denied" error**
- Solution: Allow USB debugging permission on Android device
- Check if device is unlocked (not on lock screen)

**Issue: Connection works but no data**
- Solution: Device may be locked or in wrong USB mode
- Unlock device and set to File Transfer mode

### 8. Vendor ID Reference

The system supports these major Android manufacturers:

| Manufacturer | Vendor ID | Hex |
|--------------|-----------|-----|
| Google/Pixel | 6353 | 0x18d1 |
| Samsung | 1256 | 0x04e8 |
| Xiaomi | 10007 | 0x2717 |
| OnePlus | 10821 | 0x2a45 |
| Huawei | 4817 | 0x12d1 |
| LG | 4100 | 0x1004 |
| Motorola | 8888 | 0x22b8 |
| HTC | 2996 | 0x0bb4 |
| Sony | 21324 | 0x054c |

### 9. Alternative Testing

**Use the test page:**
1. Open `test-webusb.html` in your browser
2. Click "Connect USB Device"
3. Check console for detailed error messages
4. This will help identify the specific issue

**ADB Command Line Test:**
```bash
# Check if device is detected by ADB
adb devices

# If device shows as "unauthorized"
adb kill-server
adb start-server

# Try connecting again
```

### 10. Final Checklist

Before clicking "Connect USB Device":

- [ ] Developer Options enabled
- [ ] USB Debugging enabled
- [ ] Device connected via data cable
- [ ] USB mode set to File Transfer/MTP
- [ ] Device is unlocked (not on lock screen)
- [ ] Using Chrome or Edge browser
- [ ] On HTTPS or localhost
- [ ] USB debugging permission allowed

### 11. Still Not Working?

If you've tried everything above:

1. **Check device compatibility**: Some devices have restricted USB debugging
2. **Try different computer**: USB drivers might be an issue
3. **Use ADB wirelessly**: Enable wireless debugging if available
4. **Contact support**: Provide browser console logs and device model

### 12. Success Indicators

When everything works correctly:
- Device appears in browser selection dialog
- Connection succeeds without errors
- Device information appears in the dashboard
- Console shows successful device detection logs

---

**Remember**: This system is for lawful forensic investigations only. Ensure you have proper authorization before attempting to connect to any device.