# Spotify Album Finder

A simple React app to search for albums by artist using the Spotify API.

## Features
- Search for an artist and view their albums
- Uses Spotify's public API
- Responsive UI with React Bootstrap

- TODO: better ui
## Getting Started

### Prerequisites
- Node.js and npm installed
- Spotify API credentials (Client ID and Client Secret)
1. Clone the repository or download the source code.
2. Install dependencies:
   ```sh
   npm install
   ```
3. Create a `.env` file in the root directory and add your Spotify credentials:
   ```env
   VITE_CLIENT_ID=your_spotify_client_id
   VITE_CLIENT_SECRET=your_spotify_client_secret
   ```
4. Start the development server:
   ```sh
   npm run dev
   ```

## Usage
- Enter an artist's name in the search bar and press Enter or click the search button.
- The app will display a list of albums for the artist.

## Built With
- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [React Bootstrap](https://react-bootstrap.github.io/)
