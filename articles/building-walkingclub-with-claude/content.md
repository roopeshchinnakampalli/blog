## Why I Built It

Walking is the easiest habit to start and the easiest one to drop. What keeps me going is other people: a friend who’s 2,000 steps ahead, or a group chat that notices when I skip a day.

So I built **[WalkingClub](https://walkingclub.builtwithai.fyi/)**, a small app for walking with friends, family, or coworkers, even when you’re in different cities. You make a group, share a short code, and everyone’s steps show up on one live leaderboard. No manual logging, no wearable required.

It’s live on the [App Store](https://apps.apple.com/us/app/walkingclub-walk-together/id6846087765) for iPhone today, and Android is on the way.

## What WalkingClub Does

### Groups with a daily minimum
Anyone can start an invite-only club, set a daily step minimum and an optional weekly group goal, and invite people with a 6-letter code or a link. You can be in as many groups as you like: family, office, or the running crew that secretly prefers walking.

### Steps log themselves
Sign in with Apple, allow Apple Health access, and pick a daily goal. Steps sync automatically from your iPhone and Apple Watch (with Health Connect coming on Android), along with today’s walks and runs. Miles or kilometres — your choice.

### A leaderboard worth checking
Every group has live rankings for Today, Week, and Month that update throughout the day. The progress bar shows how close each person is to the group’s goal, not just to whoever is in first. Weekly results go out every Monday, alongside gentle nudges when you hit your goal or when someone passes you.

### Missed-day strikes
Miss the group’s daily minimum and you get a small coral tally mark next to your name. It’s a nudge, not a punishment — and today never counts until it’s over.

### A Today screen that makes you want to walk
The Today screen shows your step ring, how many steps and roughly how many minutes are left, distance, active time, your streak, and weekly chart. It also shows the sky for your local weather and the best walk window of the day. A little walker named **Bean** heads along a trail toward your goal flag, with a confetti celebration when you hit it.

### Make the walker yours
In your profile you can customize Bean’s shape, look, and color. Bean has moods that change with your progress, dresses for the weather, holds a trophy when you’re on top, and wears a plaster after a missed day.

### Log steps from your AI assistant (MCP)
No app? WalkingClub also works as a remote [MCP connector](https://walkingclub.builtwithai.fyi/assistants) (`https://walkingclub.builtwithai.fyi/mcp`) in Meta’s Muse and other AI assistants supporting MCP. You can sign in via email with a 6-digit code, join a club by code, check leaderboards, and ask your assistant to log your Apple Health steps automatically each evening.

Steps submitted through an assistant are tagged **“via Agent”**, and club creators can choose whether assistant-logged steps count.

### Private by design
Your club only sees your name and your daily step total — workouts, distance, and other health data stay on your device. Clubs are invite-only so people outside your groups can’t see you, there are no ads or tracking, and you can delete your account and data at any time.

### The small things
- A share card to invite friends
- Light, dark, and six accent colors
- Report and block tools so groups stay friendly
- Designed for iPhone Duo too, with layouts for both screens

## How I Built It

I built WalkingClub with Claude as my build partner, going from initial idea to the App Store in about a week:

- **Dec 7:** Designed the iOS screens and picked the stack — SwiftUI on iPhone, Kotlin and Material 3 on Android, and Supabase as one shared backend.
- **Dec 11:** First build running on my iPhone, with push notifications and the Monday results job.
- **Dec 12:** Website, privacy policy, and support pages live, followed by the first App Store submission.
- **Dec 13:** Apple came back asking for more information. I answered, added report and block, and resubmitted.
- **Dec 14:** Approved. WalkingClub 2.0 went live on the App Store.
- **Dec 16:** The updated Today screen, Bean, missed-day strikes, and the AI-assistant MCP connector all in testing.

## What I Learned

- **Design first, code second.** Every feature started as a mockup I could react to. It’s much cheaper to change a picture than an app.
- **Ship in versions.** Each release lives on its own branch, so the live app never breaks while the next version is being built.
- **One request, two platforms.** Every change was made on iOS and Android together, so Android won’t turn into a rewrite later.
- **The AI writes code fast; you still own the decisions.** What the app should feel like, what to leave out, and when to ship were still mine to make.

## Try It

WalkingClub is live on iPhone now, with Android coming soon:

- **App Store:** [WalkingClub on the App Store](https://apps.apple.com/us/app/walkingclub-walk-together/id6846087765)
- **Website & 80-second demo:** [walkingclub.builtwithai.fyi](https://walkingclub.builtwithai.fyi/)
- **AI assistant / MCP setup:** [walkingclub.builtwithai.fyi/assistants](https://walkingclub.builtwithai.fyi/assistants)
- **Original write-up on X:** [Read the thread on X](https://x.com/roopesh_reddy/status/2133292718822699254)

Start a group with the people you’d actually go for a walk with, and send them the code. If you try it, let me know what I should build next.
