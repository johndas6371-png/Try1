# Ludo Dash

A lightweight browser-based Ludo game with a polished glassmorphism interface, animated tokens, safe cells, captures, bonus rolls on sixes, and a live scoreboard.

## Play locally on the same computer

Open `index.html` directly in a browser, or run a tiny local server from this folder:

```bash
python3 -m http.server 4173
```

Then visit <http://127.0.0.1:4173/index.html> on the same computer where the command is running.

## Open on a phone or another device

`127.0.0.1` only points to the device you are using. If you type `127.0.0.1` on your phone, the phone looks for a server running on the phone itself, so Chrome shows `ERR_CONNECTION_REFUSED` unless the server is also running there.

To play from a phone while the game server runs on your computer:

1. Connect the phone and computer to the same Wi-Fi network.
2. Start the server so other devices can reach it:

   ```bash
   python3 -m http.server 4173 --bind 0.0.0.0
   ```

3. Find your computer's local IP address:

   ```bash
   hostname -I
   ```

4. Open this URL on the phone, replacing `YOUR_COMPUTER_IP` with that local IP:

   ```text
   http://YOUR_COMPUTER_IP:4173/index.html
   ```

For example, if your computer IP is `192.168.1.23`, open <http://192.168.1.23:4173/index.html>.

If it still does not open, make sure the terminal server is still running, the phone is on the same Wi-Fi, and your firewall allows port `4173`.


## Phone par bina command ke kaise chalayein

Agar aap sirf phone use kar rahe hain aur terminal command nahi chala sakte, `play.html` use karein. Ye single-file version hai jisme HTML, CSS, aur JavaScript sab ek hi file me bundled hai.

### Direct file open

1. `play.html` ko phone me download/copy karein.
2. Phone ke file manager me `play.html` par tap karein.
3. Browser choose karein, jaise Chrome.

### No-code hosting option

Agar direct file open ka option phone me block ho, `play.html` ko kisi static hosting service par upload karein, jaise GitHub Pages, Netlify Drop, ya Vercel. Upload ke baad jo public URL mile, usse phone me open kar sakte hain.

> Note: Main yahan se aapke liye public internet link host nahi kar sakta, lekin `play.html` isi ka no-command, phone-friendly version hai.

## Rules implemented

- Four local players take turns: Red, Green, Yellow, and Blue.
- Roll a 6 to move a token from base onto the board.
- Rolling a 6 grants another turn.
- Landing on an opponent outside a safe star sends that token back to base.
- Tokens must land exactly in the final home position.
- The first player to bring all four tokens home wins.
