import { useState } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tab,
} from "@mui/material";
import { CheckCircle, Cancel, Info, People, Schema, Facebook, Web } from "@mui/icons-material";

export default function LandingPage() {
  const [url, setUrl] = useState("");
  const [ogData, setOgData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOgData(null);

    try {
      const response = await fetch(
        `http://localhost:3001/api/preview?url=${encodeURIComponent(url)}`
      );
      if (!response.ok) throw new Error("Failed to fetch preview");
      const data = await response.json();
      setOgData(data);
    } catch (err) {
      console.error(err);
      setError("Could not fetch OG data. Please check the URL.");
    } finally {
      setLoading(false);
    }
  };

  function renderStatus(path) {
    const keys = path.split(".");
    let value = ogData.missing;
    keys.forEach((k) => (value = value[k]));
    return value ? (
      <Cancel sx={{ color: "red" }} />
    ) : (
      <CheckCircle sx={{ color: "green" }} />
    );
  }

  return (
    <Container maxWidth="lg">
      {/* Intro */}
      <Box
        minHeight="40vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
        flexDirection="column"
        textAlign="center"
        py={8}
      >
        <Typography variant="h1" gutterBottom sx={{ fontSize: '3rem' }}>
          Open Graph – SEO Validator
        </Typography>
        <Typography mb={4} color="text.secondary">
          Analyze how your link appears on social media and discover
          missing OG/SEO fields.
        </Typography>
        <Box component="form" onSubmit={handleSubmit} width="100%">
          <Grid container spacing={2} justifyContent="center">
            <Grid item xs={12} sm={9}>
              <TextField
                fullWidth
                required
                placeholder="https://yourwebsite.com"
                label="Website URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                sx={{ width: '300px' }}
              />
            </Grid>
            <Grid item xs={12} sm="auto">
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{ height: '100%', px: 4 }}
              >
                {loading ? "Analyzing..." : "Analyze"}
              </Button>
            </Grid>
          </Grid>
        </Box>

        {error && (
          <Typography color="error" mt={2}>
            {error}
          </Typography>
        )}
      </Box>

      {/* RESULTS */}
      {ogData && (
        <Box mb={8}>
          {/* ---- PAGE INFO ---- */}
          <Info sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="Page Info" rows={[
            { field: "Title", value: ogData.page.title, statusPath: "page.title" },
            { field: "Description", value: ogData.page.description, statusPath: "page.description" },
            { field: "H1", value: ogData.page.h1, statusPath: "page.h1" },
            { field: "Word Count", value: ogData.page.word_count, statusPath: "page.word_count" }
          ]} />

          {/* ---- SEO ---- */}
          <Facebook sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="SEO" rows={[
            { field: "Canonical", value: ogData.seo.canonical, statusPath: "seo.canonical" },
            { field: "Robots", value: ogData.seo.robots, statusPath: "seo.robots" },
            { field: "Hreflang", value: ogData.seo.hreflang.join(", "), statusPath: "seo.hreflang" },
            { field: "Meta Refresh", value: ogData.seo.meta_refresh, statusPath: "seo.meta_refresh" }
          ]} />

          {/* ---- SOCIAL (OG+TWITTER) ---- */}
          <People sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="Open Graph Tags" rows={
            Object.entries(ogData.social.og).map(([k, v]) => ({
              field: k, value: v, statusPath: "social.og_tags"
            }))
          } />
          <BlockTable title="Twitter Tags" rows={
            Object.entries(ogData.social.twitter).map(([k, v]) => ({
              field: k, value: v, statusPath: "social.twitter_tags"
            }))
          } />

          {/* ---- FAVICONS ---- */}
          <Web sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="Favicons" rows={
            ogData.favicon.map((i, idx) => ({
              field: `Icon ${idx+1}`, value: `${i.url} | ${i.sizes}`, statusPath: "favicons"
            }))
          } />

          {/* ---- SCHEMA ORG (FULL JSON) ---- */}
          <Schema sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="Schema.org (JSON)" rows={
            ogData.schema_org.map((item, i) => ({
              field: `Item ${i+1}`, value: JSON.stringify(item, null, 2), statusPath: "schema_org"
            }))
          } multiline />

          {/* ---- STRUCTURED DATA TYPES ---- */}
          <DataArray sx={{ color: "black", float: "left", marginRight: "10px", marginTop: "5px" }} />
          <BlockTable title="Structured Data Types" rows={[
            { field: "Types", value: ogData.structured_data_types.join(", "), statusPath: "structured_data_types" }
          ]} />

          {/* ---- IMAGES MISSING ALT ---- */}
          <BlockTable title="Images missing alt" rows={
            ogData.social.image_alt.length > 0 ?
              ogData.social.image_alt.map((src, i) => ({
                field: `Image ${i+1}`, value: src, statusPath: "social.images_without_alt"
              })) :
              [{ field: "-", value: "None", statusPath: "social.images_without_alt" }]
          } />

          {/* ---- TRACKING PIXELS ---- */}
          <BlockTable title="Tracking Pixels" rows={[
            { field: "Pixels", value: ogData.tracking_pixels.join(", "), statusPath: "tracking_pixels" }
          ]} />

          {/* ------ PREVIEW CARDS ------ */}
          <Box mt={6}>
            <Typography variant="h4" mb={2}>Preview Cards</Typography>

            {/* Facebook style */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Facebook preview
                </Typography>
                <img src={ogData.social.og["og:image"]} style={{ width: "100%", borderRadius: 8 }} alt="" />
                <Typography variant="h6" mt={2}>{ogData.social.og["og:title"]}</Typography>
                <Typography variant="body2">{ogData.social.og["og:description"]}</Typography>
              </CardContent>
            </Card>

            {/* Twitter style */}
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Twitter (X) preview
                </Typography>
                <img src={ogData.social.og["og:image"]} style={{ width: "100%", borderRadius: 8 }} alt="" />
                <Typography variant="h6" mt={2}>{ogData.social.og["og:title"]}</Typography>
                <Typography variant="body2">{ogData.social.og["og:description"]}</Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>
      )}

    </Container>
  );

  /* ---------------------- Sub Component ----------------------*/
  function BlockTable({ title, rows, statusPath, multiline = false }) {
    return (
      <Box mb={5}>
        <Typography variant="h5" gutterBottom>{title}</Typography>
        <Card>
          <CardContent>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Field</strong></TableCell>
                  <TableCell><strong>Value</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.field}</TableCell>
                    <TableCell>
                      {multiline ? (
                        <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{r.value}</pre>
                      ) : (
                        r.value
                      )}
                    </TableCell>
                    <TableCell>{renderStatus(r.statusPath)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Box>
    );
  }
}
