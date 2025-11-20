import  './app.css'
import { FormControl, InputGroup, Container, Button, Card, Row, Modal } from  'react-bootstrap'
import { useState, useEffect } from  'react'
 
const  clientId  =  import.meta.env.VITE_CLIENT_ID;
const  clientSecret  =  import.meta.env.VITE_CLIENT_SECRET;



function App() {
	const SONGS_PER_PAGE = 10;
	const LYRICS_PER_PAGE = 5;
	const [searchType, setSearchType] = useState('artist');
	const [searchInput, setSearchInput] = useState("");
	const [accessToken, setAccessToken] = useState("");
	const [albums, setAlbums] = useState([]);
	const [songInput, setSongInput] = useState("");
	const [songResults, setSongResults] = useState([]);
	const [songError, setSongError] = useState("");
	const [songPage, setSongPage] = useState(1);
	const [songTotal, setSongTotal] = useState(0);
	const [showAlbumModal, setShowAlbumModal] = useState(false);
	const [selectedAlbum, setSelectedAlbum] = useState(null);
	// Lyrics search state
	const [lyricsInput, setLyricsInput] = useState("");
	const [lyricsResults, setLyricsResults] = useState([]);
	const [lyricsError, setLyricsError] = useState("");
	const [lyricsLoading, setLyricsLoading] = useState(false);
	const [lyricsPage, setLyricsPage] = useState(1);
	const [lyricsTotal, setLyricsTotal] = useState(0);
	const [selectedLyrics, setSelectedLyrics] = useState(null);
	// Genius API search via backend proxy
	async function searchLyrics(page = 1) {
		setLyricsError("");
		setLyricsResults([]);
		setLyricsTotal(0);
		setSelectedLyrics(null);
		if (!lyricsInput.trim()) return;
		setLyricsLoading(true);
		try {
			const res = await fetch(
				`/api/genius/search?q=${encodeURIComponent(lyricsInput)}&per_page=${LYRICS_PER_PAGE}&page=${page}`
			);
			const data = await res.json();
			if (!data.response || !data.response.hits || data.response.hits.length === 0) {
				setLyricsError("No results found.");
				setLyricsLoading(false);
				return;
			}
			setLyricsResults(data.response.hits);
			setLyricsTotal(data.response.hits.length * page + (data.response.next_page ? LYRICS_PER_PAGE : 0));
			setLyricsPage(page);
		} catch (e) {
			setLyricsError("Error searching lyrics.");
		}
		setLyricsLoading(false);
	}

	// Fetch lyrics HTML from Genius song page (demo, real implementation needs backend proxy due to CORS)
	async function fetchLyricsFromGeniusUrl(url) {
		setSelectedLyrics({ ...selectedLyrics, lyrics: 'Loading lyrics...' });
		// In production, you need a backend proxy to fetch and parse lyrics from Genius due to CORS restrictions.
		// Here, we just show a placeholder.
		setSelectedLyrics({ ...selectedLyrics, lyrics: 'Full lyrics are not available in this demo. You need a backend proxy to fetch lyrics HTML from Genius.' });
	}

	useEffect(() => {
		var authParams = {
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body:
				"grant_type=client_credentials&client_id=" +
				clientId +
				"&client_secret=" +
				clientSecret,
		};
		fetch("https://accounts.spotify.com/api/token", authParams)
			.then((result) => result.json())
			.then((data) => {
				setAccessToken(data.access_token);
			});
	}, []);

	// Artist album search
	async function searchArtistAlbums() {
		var artistParams = {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + accessToken,
			},
		};

		// Get Artist
		var artistID = await fetch(
			"https://api.spotify.com/v1/search?q=" +
				searchInput +
				"&type=artist",
			artistParams
		)
			.then((result) => result.json())
			.then((data) => {
				return data.artists.items[0]?.id;
			});

		if (!artistID) {
			setAlbums([]);
			return;
		}

		// Get Artist Albums
		await fetch(
			"https://api.spotify.com/v1/artists/" +
				artistID +
				"/albums?include_groups=album&market=US&limit=50",
			artistParams
		)
			.then((result) => result.json())
			.then((data) => {
				setAlbums(data.items);
			});
	}


	// Song search with pagination
	async function searchSongDetails(page = 1) {
		setSongError("");
		setSongResults([]);
		setSongTotal(0);
		if (!songInput.trim()) return;
		var songParams = {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + accessToken,
			},
		};

		const offset = (page - 1) * SONGS_PER_PAGE;
		// Search for tracks (multiple results)
		const trackData = await fetch(
			`https://api.spotify.com/v1/search?q=${encodeURIComponent(songInput)}&type=track&limit=${SONGS_PER_PAGE}&offset=${offset}`,
			songParams
		)
			.then((result) => result.json())
			.catch(() => null);

		if (!trackData || !trackData.tracks || !trackData.tracks.items.length) {
			setSongError("No songs found.");
			return;
		}
		setSongResults(trackData.tracks.items);
		setSongTotal(trackData.tracks.total);
		setSongPage(page);
	}

	return (
		<div className="app-main-layout">
			<aside className="sidebar">
				<div className="sidebar-title">Search Types</div>
				<ul className="sidebar-list">
					<li
						className={"sidebar-item" + (searchType === 'artist' ? ' active' : '')}
						onClick={() => setSearchType('artist')}
						style={{ cursor: 'pointer' }}
					>
						Artist Albums
					</li>
					<li
						className={"sidebar-item" + (searchType === 'song' ? ' active' : '')}
						onClick={() => setSearchType('song')}
						style={{ cursor: 'pointer' }}
					>
						Song Search
					</li>
					<li
						className={"sidebar-item" + (searchType === 'lyrics' ? ' active' : '')}
						onClick={() => setSearchType('lyrics')}
						style={{ cursor: 'pointer' }}
					>
						Lyrics Search
					</li>
				</ul>
			</aside>
			<main className="main-content">
				{searchType === 'lyrics' && (
					<>
						<div className="search-bar-container">
							<InputGroup className="search-bar">
								<FormControl
									placeholder="Type lyrics here..."
									type="input"
									aria-label="Search for lyrics"
									onKeyDown={(event) => {
										if (event.key === "Enter") {
											searchLyrics(1);
										}
									}}
									onChange={(event) => setLyricsInput(event.target.value)}
									value={lyricsInput}
								/>
								<Button onClick={() => searchLyrics(1)}>Search</Button>
							</InputGroup>
						</div>
						<div className="song-details-container" style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
							{lyricsError && <div style={{ color: 'red', marginBottom: '1rem' }}>{lyricsError}</div>}
							{lyricsLoading && <div>Loading...</div>}
							{lyricsResults.length > 0 && (
								<>
									<Row style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
										{lyricsResults.map((hit, idx) => (
											<Card key={hit.result.id} style={{ width: 320, marginBottom: 24, borderRadius: 16, boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)', cursor: 'pointer' }}
												onClick={() => {
													setSelectedLyrics({
														title: hit.result.title,
														artist: hit.result.primary_artist.name,
														image: hit.result.song_art_image_url,
														url: hit.result.url,
														lyrics: null,
													});
													fetchLyricsFromGeniusUrl(hit.result.url);
												}}
											>
												{hit.result.song_art_image_url && (
													<Card.Img src={hit.result.song_art_image_url} style={{ borderRadius: '16px 16px 0 0', width: '100%', height: 180, objectFit: 'cover' }} />
												)}
												<Card.Body>
													<Card.Title style={{ fontSize: '1.1rem', fontWeight: 600, textAlign: 'center', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis', minHeight: '2.5em' }}>{hit.result.title}</Card.Title>
													<Card.Text><b>Artist:</b> {hit.result.primary_artist.name}</Card.Text>
												</Card.Body>
											</Card>
										))}
									</Row>
									{/* Pagination Controls */}
									<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 24 }}>
										<Button
											variant="secondary"
											onClick={() => searchLyrics(lyricsPage - 1)}
											disabled={lyricsPage === 1}
										>
											Previous
										</Button>
										<span style={{ fontWeight: 500 }}>
											Page {lyricsPage}
										</span>
										<Button
											variant="secondary"
											onClick={() => searchLyrics(lyricsPage + 1)}
											disabled={lyricsResults.length < LYRICS_PER_PAGE}
										>
											Next
										</Button>
									</div>
								</>
							)}
							{/* Lyrics Modal */}
							{selectedLyrics && (
								<Modal show={!!selectedLyrics} onHide={() => setSelectedLyrics(null)} centered>
									<Modal.Header closeButton>
										<Modal.Title>{selectedLyrics.title} - {selectedLyrics.artist}</Modal.Title>
									</Modal.Header>
									<Modal.Body>
										{selectedLyrics.image && (
											<img src={selectedLyrics.image} alt={selectedLyrics.title} style={{ width: '100%', borderRadius: 12, marginBottom: 16 }} />
										)}
										<div style={{ whiteSpace: 'pre-line', maxHeight: 350, overflowY: 'auto' }}>
											{selectedLyrics.lyrics || <span style={{ color: '#888' }}>Lyrics will appear here if available.</span>}
										</div>
										<div style={{ marginTop: 12 }}>
											<Button href={selectedLyrics.url} target="_blank" rel="noopener noreferrer" className="album-link-btn">View on Genius</Button>
										</div>
									</Modal.Body>
								</Modal>
							)}
						</div>
					</>
				)}
				{searchType === 'artist' && (
					<>
						<div className="search-bar-container">
							<InputGroup className="search-bar">
								<FormControl
									placeholder="Search For Artist"
									type="input"
									aria-label="Search for an Artist"
									onKeyDown={(event) => {
										if (event.key === "Enter") {
											searchArtistAlbums();
										}
									}}
									onChange={(event) => setSearchInput(event.target.value)}
									value={searchInput}
								/>
								<Button onClick={searchArtistAlbums}>Search</Button>
							</InputGroup>
						</div>
						<div className="albums-container">
							<Row className="albums-row">
								{albums.map((album) => (
									<Card
										key={album.id}
										className="album-card"
										style={{ cursor: 'pointer' }}
										onClick={() => {
											setSelectedAlbum(album);
											setShowAlbumModal(true);
										}}
									>
										<Card.Img
											width={200}
											src={album.images[0]?.url}
											className="album-img"
										/>
										<Card.Body>
											<Card.Title className="album-title">{album.name}</Card.Title>
											<Card.Text className="album-release">
												Release Date: <br /> {album.release_date}
											</Card.Text>
											<Button
												href={album.external_urls.spotify}
												className="album-link-btn"
												target="_blank"
												rel="noopener noreferrer"
												onClick={e => e.stopPropagation()}
											>
												Album Link
											</Button>
										</Card.Body>
									</Card>
								))}
							</Row>
						</div>
					</>
				)}
				{searchType === 'song' && (
					<>
						<div className="search-bar-container">
							<InputGroup className="search-bar">
								<FormControl
									placeholder="Search For Song Title"
									type="input"
									aria-label="Search for a Song"
									onKeyDown={(event) => {
										if (event.key === "Enter") {
											searchSongDetails(1);
										}
									}}
									onChange={(event) => setSongInput(event.target.value)}
									value={songInput}
								/>
								<Button onClick={() => searchSongDetails(1)}>Search</Button>
							</InputGroup>
						</div>
						<div className="song-details-container" style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
							{songError && <div style={{ color: 'red', marginBottom: '1rem' }}>{songError}</div>}
							{songResults.length > 0 && (
								<>
									<Row style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
										{songResults.map((track) => (
											<Card key={track.id} style={{ width: 320, marginBottom: 24, borderRadius: 16, boxShadow: '0 2px 16px 0 rgba(0,0,0,0.07)' }}>
												{track.album.images[0]?.url && (
													<Card.Img src={track.album.images[0].url} style={{ borderRadius: '16px 16px 0 0', width: '100%', height: 180, objectFit: 'cover' }} />
												)}
												<Card.Body>
													<Card.Title style={{ fontSize: '1.1rem', fontWeight: 600, textAlign: 'center', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis', minHeight: '2.5em' }}>{track.name}</Card.Title>
													<Card.Text><b>Artist(s):</b> {track.artists.map(a => a.name).join(', ')}</Card.Text>
													<Card.Text><b>Album:</b> {track.album.name}</Card.Text>
													<Card.Text><b>Release Date:</b> {track.album.release_date}</Card.Text>
													<Card.Text><b>Popularity:</b> {track.popularity}</Card.Text>
													<Card.Text><b>Explicit:</b> {track.explicit ? 'Yes' : 'No'}</Card.Text>
													{track.preview_url && (
														<Card.Text>
															<audio controls src={track.preview_url} style={{ width: '100%' }}>
																Your browser does not support the audio element.
															</audio>
														</Card.Text>
													)}
													<Button
														href={track.external_urls.spotify}
														className="album-link-btn"
														target="_blank"
														rel="noopener noreferrer"
														style={{ marginTop: 12 }}
													>
														Open in Spotify
													</Button>
												</Card.Body>
											</Card>
										))}
									</Row>
									{/* Pagination Controls */}
									<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 24 }}>
										<Button
											variant="secondary"
											onClick={() => searchSongDetails(songPage - 1)}
											disabled={songPage === 1}
										>
											Previous
										</Button>
										<span style={{ fontWeight: 500 }}>
											Page {songPage} of {Math.ceil(songTotal / SONGS_PER_PAGE)}
										</span>
										<Button
											variant="secondary"
											onClick={() => searchSongDetails(songPage + 1)}
											disabled={songPage * SONGS_PER_PAGE >= songTotal}
										>
											Next
										</Button>
									</div>
								</>
							)}
						</div>
					</>
				)}
			{/* Album Info Modal */}
			<Modal show={showAlbumModal} onHide={() => setShowAlbumModal(false)} centered>
				{selectedAlbum && (
					<>
						<Modal.Header closeButton>
							<Modal.Title>{selectedAlbum.name}</Modal.Title>
						</Modal.Header>
						<Modal.Body>
							{selectedAlbum.images[0]?.url && (
								<img
									src={selectedAlbum.images[0].url}
									alt={selectedAlbum.name}
									style={{ width: '100%', borderRadius: 12, marginBottom: 16 }}
								/>
							)}
							<div><b>Release Date:</b> {selectedAlbum.release_date}</div>
							<div><b>Total Tracks:</b> {selectedAlbum.total_tracks}</div>
							{selectedAlbum.artists && (
								<div><b>Artist(s):</b> {selectedAlbum.artists.map(a => a.name).join(', ')}</div>
							)}
							{selectedAlbum.label && (
								<div><b>Label:</b> {selectedAlbum.label}</div>
							)}
							{selectedAlbum.copyrights && selectedAlbum.copyrights.length > 0 && (
								<div><b>Copyrights:</b> {selectedAlbum.copyrights.map(c => c.text).join('; ')}</div>
							)}
							{selectedAlbum.album_type && (
								<div><b>Album Type:</b> {selectedAlbum.album_type}</div>
							)}
							<div style={{ marginTop: 12 }}>
								<Button
									href={selectedAlbum.external_urls.spotify}
									target="_blank"
									rel="noopener noreferrer"
									className="album-link-btn"
								>
									Open in Spotify
								</Button>
							</div>
						</Modal.Body>
					</>
				)}
			</Modal>
		</main>
	</div>
	);
}

export default App;