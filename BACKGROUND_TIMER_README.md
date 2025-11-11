# Background Timer & Alarm Features

## What's New

Your Pomodoro timer now runs in the background and plays alarms when sessions complete!

### Background Operation
- Timer continues running when app is minimized or closed
- Automatic notifications when timer completes
- Timer state persists across app restarts

### Alarm System
- Plays alarm sound + vibration when timer completes
- Works both in-app and via notifications
- Enhanced vibration patterns for better alerts

## How It Works

1. **Background Tasks**: Uses Expo's background fetch to check timer status every 15 seconds
2. **Persistent Storage**: Timer state saved to device storage
3. **Notifications**: Scheduled notifications trigger when timer completes
4. **Alarm Service**: Handles sound and vibration playback

## Custom Alarm Sound

To add a custom alarm sound:
1. Place your MP3 file at `assets/sounds/alarm.mp3`
2. Uncomment the custom sound loading code in `services/AlarmService.ts`
3. Rebuild the app

## Permissions Required

The app now requests these additional permissions:
- `WAKE_LOCK`: Keep device awake for accurate timing
- `FOREGROUND_SERVICE`: Run background tasks
- `USE_FULL_SCREEN_INTENT`: Show notifications over lock screen

## Testing

1. Start a timer (set to 1 minute for testing)
2. Minimize or close the app
3. Wait for timer to complete
4. You should receive notification + alarm

## Troubleshooting

- **Timer stops in background**: Check if battery optimization is disabled for the app
- **No alarm sound**: Ensure notification permissions are granted
- **Notifications not showing**: Check Do Not Disturb settings