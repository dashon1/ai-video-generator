# Manual Testing Guide - Voice Features
## Create DAT 4ME Platform

**Deployment URL**: https://a9fcs7kg8bsu.space.minimax.io  
**Test Account**: dashonmcfarlanemarketing@gmail.com  
**Testing Date**: November 2, 2025

---

## Pre-Testing Setup

### Browser Requirements
- **Recommended**: Google Chrome (latest version)
- **Alternatives**: Microsoft Edge, Safari 14+
- **Required Permissions**: Microphone access

### Login Process
1. Navigate to: https://a9fcs7kg8bsu.space.minimax.io
2. Click "Sign In" or "Login"
3. Enter email: `dashonmcfarlanemarketing@gmail.com`
4. Enter password (use existing test account password)
5. Verify successful login to Dashboard

---

## Test Suite 1: Voice Input (Speech-to-Text)

### Location
Dashboard → AI Content Generator

### Test Steps

#### Test 1.1: Microphone Button Visibility
- [ ] Navigate to Dashboard
- [ ] Locate AI Content Generator section
- [ ] **VERIFY**: Microphone button 🎤 is visible next to the prompt textarea
- [ ] **VERIFY**: Button is positioned in the bottom-right area of the textarea

#### Test 1.2: Voice Input Activation
- [ ] Click the microphone button
- [ ] **VERIFY**: Browser requests microphone permission (if first time)
- [ ] Click "Allow" on permission prompt
- [ ] **VERIFY**: Button turns red and begins pulsing
- [ ] **VERIFY**: "Listening..." text appears with animated waveform bars
- [ ] **VERIFY**: Visual feedback shows 3 animated bars of different heights

#### Test 1.3: Speech Recognition
- [ ] With microphone active, speak clearly: "Create a futuristic AI robot awakening in a laboratory"
- [ ] **VERIFY**: Interim transcript appears in gray text while speaking
- [ ] Stop speaking and wait 1-2 seconds
- [ ] **VERIFY**: Final transcript appears in the prompt textarea
- [ ] **VERIFY**: Text matches what was spoken (allowing for minor variations)

#### Test 1.4: Stop Recording
- [ ] Click the microphone button again
- [ ] **VERIFY**: Button stops pulsing and returns to normal blue color
- [ ] **VERIFY**: "Listening..." indicator disappears
- [ ] **VERIFY**: Transcript remains in the prompt field

#### Test 1.5: Edit Voice Transcript
- [ ] After voice input, manually edit the text in the textarea
- [ ] **VERIFY**: Text can be edited normally
- [ ] **VERIFY**: Changes are preserved

---

## Test Suite 2: Text-to-Speech (Content Playback)

### Location 1: AI Content Generator - Generated Items

#### Test 2.1: TTS Button on Generated Images
- [ ] Navigate to Dashboard → AI Content Generator
- [ ] Locate a generated image in the "Recently Generated" section
- [ ] Hover over the image card
- [ ] **VERIFY**: Overlay appears with speaker icon 🔊
- [ ] **VERIFY**: Download button also appears

#### Test 2.2: Play Generated Item Description
- [ ] Click the speaker icon on a generated item
- [ ] **VERIFY**: Audio playback begins
- [ ] **VERIFY**: Item name and creation date are read aloud
- [ ] Listen to complete playback
- [ ] **VERIFY**: Audio is clear and understandable

#### Test 2.3: Pause/Resume TTS
- [ ] Click speaker icon to start playback
- [ ] While playing, click the pause button ⏸️
- [ ] **VERIFY**: Audio pauses
- [ ] **VERIFY**: Button changes to play/resume icon
- [ ] Click again to resume
- [ ] **VERIFY**: Audio continues from where it paused

#### Test 2.4: Stop TTS
- [ ] Start playback
- [ ] Click the stop button 🔇
- [ ] **VERIFY**: Audio stops immediately
- [ ] **VERIFY**: Buttons return to initial state

### Location 2: Movie Production - Scene Descriptions

#### Test 2.5: TTS on Scene Cards
- [ ] Navigate to Movie Production page
- [ ] Ensure "Scenes" tab is selected
- [ ] Locate a scene card
- [ ] **VERIFY**: Speaker icon is visible next to scene description
- [ ] Click the speaker icon
- [ ] **VERIFY**: Scene title and description are read aloud

#### Test 2.6: TTS on Scene Scripts
- [ ] Scroll to find a scene with script text (in gray box)
- [ ] **VERIFY**: Speaker icon appears next to the script
- [ ] Click the speaker icon
- [ ] **VERIFY**: Full script text is read aloud
- [ ] **VERIFY**: Playback is smooth and complete

### Location 3: Movie Production - Characters

#### Test 2.7: TTS on Character Cards
- [ ] Click the "Characters" tab in Movie Production
- [ ] Locate a character card
- [ ] **VERIFY**: Speaker icon is visible
- [ ] Click the speaker icon
- [ ] **VERIFY**: Character name, description, and appearance are read aloud
- [ ] **VERIFY**: All text content is included in the audio

---

## Test Suite 3: Audio Generation

### Location
Dashboard → AI Content Generator → Audio Tab

#### Test 3.1: Audio Tab Access
- [ ] Navigate to Dashboard → AI Content Generator
- [ ] Click the "Audio" tab (music note icon 🎵)
- [ ] **VERIFY**: Tab activates and shows audio-specific interface
- [ ] **VERIFY**: Prompt textarea is still visible
- [ ] **VERIFY**: Voice input button is available

#### Test 3.2: Generate Audio (Mock Mode)
- [ ] In the Audio tab, enter text: "Welcome to the future of AI-powered creativity"
- [ ] OR use voice input to speak the same text
- [ ] Click the Generate button (wand icon)
- [ ] **VERIFY**: Loading indicator appears
- [ ] **VERIFY**: "Generating your audio..." message displays
- [ ] Wait for completion
- [ ] **VERIFY**: Success message or new audio item appears

#### Test 3.3: Audio Player Component
- [ ] After generating audio (or if existing audio items are present)
- [ ] Locate an audio item in "Recently Generated"
- [ ] **VERIFY**: Audio player component is displayed (not just an icon)
- [ ] **VERIFY**: Player shows:
  - Play/Pause button
  - Restart button
  - Time display (0:00 / duration)
  - Progress bar
  - Volume control slider

#### Test 3.4: Audio Playback Controls
- [ ] Click the Play button ▶️ on an audio player
- [ ] **VERIFY**: Button changes to Pause ⏸️
- [ ] **VERIFY**: Progress bar advances
- [ ] **VERIFY**: Time counter updates

#### Test 3.5: Audio Player Progress Bar
- [ ] While audio is playing, click on the progress bar
- [ ] **VERIFY**: Playback jumps to the clicked position
- [ ] **VERIFY**: Time display updates accordingly

#### Test 3.6: Volume Control
- [ ] Locate the volume slider on the audio player
- [ ] Drag the slider to adjust volume
- [ ] **VERIFY**: Volume changes in real-time
- [ ] Drag to 0
- [ ] **VERIFY**: Mute icon appears
- [ ] Click the speaker icon to mute/unmute
- [ ] **VERIFY**: Toggles between muted and unmuted states

#### Test 3.7: Restart Audio
- [ ] Start playing an audio file
- [ ] Let it play for a few seconds
- [ ] Click the restart button (rotate icon)
- [ ] **VERIFY**: Audio restarts from the beginning
- [ ] **VERIFY**: Time resets to 0:00

---

## Test Suite 4: Integration & Workflow

### End-to-End Workflow Test

#### Test 4.1: Voice-to-Content Workflow
1. [ ] Navigate to Dashboard → AI Content Generator → Image tab
2. [ ] Click microphone button
3. [ ] Speak: "A digital consciousness emerging from a neural network"
4. [ ] **VERIFY**: Text appears in prompt field
5. [ ] Select style: Cinematic
6. [ ] Select quality: High Quality
7. [ ] Click Generate
8. [ ] **VERIFY**: Image generation begins
9. [ ] Wait for completion
10. [ ] **VERIFY**: Generated image appears in gallery
11. [ ] Hover over the new image
12. [ ] Click speaker icon
13. [ ] **VERIFY**: Description is read aloud
14. [ ] **VERIFY**: Complete workflow functions seamlessly

#### Test 4.2: Cross-Tab Voice Features
- [ ] Test voice input in Image tab
- [ ] Switch to Video tab
- [ ] **VERIFY**: Voice input button still works
- [ ] Switch to Audio tab
- [ ] **VERIFY**: Voice input button still works
- [ ] **VERIFY**: All TTS buttons on generated items work across tabs

---

## Test Suite 5: Responsive Design

### Desktop View
- [ ] Test all voice features at full screen (1920x1080)
- [ ] **VERIFY**: All buttons are visible and properly positioned
- [ ] **VERIFY**: Audio player displays correctly

### Tablet View
- [ ] Resize browser to 768px width
- [ ] **VERIFY**: Microphone button remains accessible
- [ ] **VERIFY**: TTS buttons are still clickable
- [ ] **VERIFY**: Audio player adapts to smaller width

### Mobile View
- [ ] Resize browser to 375px width (iPhone size)
- [ ] **VERIFY**: All voice controls are visible
- [ ] **VERIFY**: No overlapping elements
- [ ] **VERIFY**: Buttons are touch-friendly

---

## Test Suite 6: Error Handling & Edge Cases

#### Test 6.1: Microphone Permission Denied
- [ ] Block microphone permissions in browser settings
- [ ] Click microphone button
- [ ] **VERIFY**: Error message appears
- [ ] **VERIFY**: Clear explanation is provided
- [ ] **VERIFY**: Application doesn't crash

#### Test 6.2: Browser Compatibility
- [ ] Open site in Safari (if available)
- [ ] **VERIFY**: Voice features work or graceful fallback message appears
- [ ] Open site in Firefox (if available)
- [ ] **VERIFY**: Similar compatibility check

#### Test 6.3: Empty Voice Input
- [ ] Click microphone button
- [ ] Don't speak anything
- [ ] Click microphone button again to stop
- [ ] **VERIFY**: No errors occur
- [ ] **VERIFY**: Empty transcript doesn't cause issues

#### Test 6.4: Very Long Text for TTS
- [ ] Find or create content with very long description
- [ ] Click speaker icon
- [ ] **VERIFY**: TTS handles long text without errors
- [ ] **VERIFY**: Can pause/stop during long playback

#### Test 6.5: Rapid Button Clicking
- [ ] Rapidly click microphone button multiple times
- [ ] **VERIFY**: No crashes or errors
- [ ] **VERIFY**: State remains consistent

---

## Test Suite 7: Accessibility

#### Test 7.1: Keyboard Navigation
- [ ] Use Tab key to navigate to microphone button
- [ ] Press Enter to activate
- [ ] **VERIFY**: Voice input starts
- [ ] Tab to TTS buttons
- [ ] Press Enter
- [ ] **VERIFY**: Playback begins

#### Test 7.2: Screen Reader Support
- [ ] Enable screen reader (if available)
- [ ] Navigate to voice buttons
- [ ] **VERIFY**: Buttons have descriptive labels
- [ ] **VERIFY**: State changes are announced

#### Test 7.3: Visual Indicators
- [ ] **VERIFY**: Clear visual feedback during recording (pulsing button)
- [ ] **VERIFY**: Progress bar provides visual playback indicator
- [ ] **VERIFY**: Button states are visually distinct

---

## Expected Results Summary

### ✅ Success Criteria
All tests pass with:
- Voice input accurately converts speech to text
- TTS plays content clearly and completely
- Audio player provides full playback control
- No browser console errors
- Responsive design works on all screen sizes
- Error messages are clear and helpful

### ⚠️ Known Limitations
- **Mock Mode**: Audio generation creates metadata only (requires OPENAI_API_KEY for real audio files)
- **Browser Support**: Features require modern browsers with Web Speech API support
- **Microphone**: Requires user permission for voice input

---

## Reporting Issues

If you encounter any issues during testing, please document:
1. Test number and description
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Browser and version
6. Screenshots (if applicable)
7. Console errors (if any)

---

## Post-Testing Checklist

- [ ] All test suites completed
- [ ] Issues documented (if any)
- [ ] Screenshots captured for key features
- [ ] Cross-browser testing performed
- [ ] Responsive design verified
- [ ] Accessibility checks completed

---

## Next Steps for Production

To enable full audio generation with real TTS:
1. Obtain OpenAI API key
2. Configure as environment variable: `OPENAI_API_KEY`
3. Redeploy edge function
4. Test audio generation creates actual MP3 files
5. Verify audio files are playable in the audio player

---

**Testing Complete!** 🎉

Thank you for thoroughly testing the voice interaction features of Create DAT 4ME.
