# LinkedIn Connect Note Assistant (Chrome Extension)

This extension adds **one panel section** on LinkedIn profile pages and helps you:

1. Detect if you are already connected (or invite is pending).
2. Read profile data (name + headline/about bio).
3. Generate a formal, personalized connection note.
4. Open the Connect flow and fill the note for review.

> Safety: the extension does **not** auto-send invites. You review and click Send manually.

## What it does

- Runs on `https://www.linkedin.com/in/*` profile pages.
- Shows a fixed right-side assistant panel.
- If already connected, it skips note generation.
- If not connected, it creates a formal note with profile context.

## Install locally

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder (`/workspace/ddd`)

## Usage

1. Open a person’s LinkedIn profile.
2. Wait for the panel to scan profile info.
3. Click **Open Connect + Fill Note**.
4. Review the generated note, then send manually.

## Important limitations

- LinkedIn DOM changes may require selector updates over time.
- This tool is intended for responsible, human-reviewed networking.
- Respect LinkedIn Terms of Service and anti-automation policies.
