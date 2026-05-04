import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Container,
  Grid,
  CircularProgress,
} from "@mui/material";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);

  const getWeather = async (city) => {
    const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

    const res = await fetch(
      `https://api.tomorrow.io/v4/weather/forecast?location=${city}&fields=temperature,weatherCode,temperatureAvg&timesteps=1h,1d&apikey=${API_KEY}`
    );

    return await res.json();
  };

  const getNews = async () => {
    const API_KEY = import.meta.env.VITE_NEWS_API_KEY;

    const res = await fetch(
      `https://api.nytimes.com/svc/mostpopular/v2/viewed/1.json?api-key=${API_KEY}`
    );

    const data = await res.json();
    return data.results;
  };

  const handleSearch = async () => {
    if (!city) return;

    setLoading(true);

    const weatherData = await getWeather(city);
    const newsData = await getNews();

    setWeather(weatherData);
    setNews(newsData);
    setVisibleCount(5);

    setLoading(false);
  };

  const getWeatherIcon = (code) => {
    if (code === 1000) return "☀️";
    if (code === 1100) return "🌤️";
    if (code === 1101) return "⛅";
    if (code === 1001) return "☁️";
    if (code === 4000) return "🌧️";
    return "❓";
  };

  return (
    <div style={{ background: "#f5f7fb", minHeight: "100vh", padding: "30px" }}>
      <Container maxWidth="md">

        {/* HEADER */}
        <Typography variant="h3" align="center" gutterBottom>
          🌤️ Weather & News
        </Typography>

        {/* SEARCH BOX */}
        <Card style={{ padding: "20px", marginBottom: "20px" }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={8}>
                <TextField
                  fullWidth
                  label="Enter city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </Grid>

              <Grid item xs={4}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSearch}
                  style={{ height: "100%" }}
                >
                  Search
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: "center" }}>
            <CircularProgress />
          </div>
        )}

        {/* WEATHER */}
        {weather && !loading && (
          <Card style={{ marginBottom: "20px" }}>
            <CardContent>
              <Typography variant="h5">Current Weather</Typography>

              <Typography variant="h2">
                {getWeatherIcon(
                  weather.timelines.hourly[0].values.weatherCode
                )}
              </Typography>

              <Typography variant="h6">
                {weather.timelines.hourly[0].values.temperature}°C
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* FORECAST */}
        {weather && !loading && (
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Hourly</Typography>
                  {weather.timelines.hourly.slice(0, 5).map((h, i) => (
                    <Typography key={i}>
                      {h.values.temperature}°C
                    </Typography>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6">7-Day</Typography>
                  {weather.timelines.daily.slice(0, 5).map((d, i) => (
                    <Typography key={i}>
                      {d.values.temperatureAvg}°C
                    </Typography>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* NEWS */}
        {news.length > 0 && !loading && (
          <div style={{ marginTop: "30px" }}>
            <Typography variant="h4" gutterBottom>
              📰 Top News
            </Typography>

            {news.slice(0, visibleCount).map((article, i) => (
              <Card key={i} style={{ marginBottom: "15px" }}>
                <CardContent>

                  <a href={article.url} target="_blank" rel="noreferrer">
                    <Typography variant="h6">
                      {article.title}
                    </Typography>
                  </a>

                  <Typography variant="body2" color="gray">
                    {article.byline}
                  </Typography>

                  <Typography>
                    {article.abstract}
                  </Typography>

                  {article.media?.[0]?.["media-metadata"]?.[2]?.url && (
                    <img
                      src={article.media[0]["media-metadata"][2].url}
                      width="100%"
                      style={{ marginTop: "10px", borderRadius: "10px" }}
                    />
                  )}
                </CardContent>
              </Card>
            ))}

            {visibleCount < news.length && (
              <Button
                variant="outlined"
                onClick={() => setVisibleCount(visibleCount + 5)}
              >
                Load More
              </Button>
            )}
          </div>
        )}

      </Container>
    </div>
  );
}

export default App;