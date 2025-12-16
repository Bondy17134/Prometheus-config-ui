import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import StorageIcon from '@mui/icons-material/Storage';
import WorkIcon from '@mui/icons-material/Work';
import { configApi } from '../../api/endpoints';
import type { ConfigSummary } from '../../api/types';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ConfigSummary | null>(null);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await configApi.getSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load configuration summary');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage your Prometheus configuration without editing YAML files
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              bgcolor: 'primary.main',
              color: 'white',
            }}
          >
            <WorkIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h3">{summary?.total_jobs || 0}</Typography>
            <Typography variant="body1">Total Jobs</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              bgcolor: 'secondary.main',
              color: 'white',
            }}
          >
            <StorageIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h3">{summary?.total_targets || 0}</Typography>
            <Typography variant="body1">Total Targets</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              bgcolor: 'success.main',
              color: 'white',
            }}
          >
            <AddCircleIcon sx={{ fontSize: 48, mb: 1 }} />
            <Button
              variant="contained"
              color="inherit"
              onClick={() => navigate('/add-target')}
              sx={{ mt: 1 }}
            >
              Add New Target
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
        Quick Actions
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add Linux Server
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add a new Linux server with Node Exporter
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/add-target/linux')}>
                Add Server
              </Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add Windows Server
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add a new Windows server with Windows Exporter
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/add-target/windows')}>
                Add Server
              </Button>
            </CardActions>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add Internet Link
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add ICMP probe for network monitoring
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/add-target/blackbox')}>
                Add Link
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {/* Jobs List */}
      {summary?.jobs && summary.jobs.length > 0 && (
        <>
          <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
            Jobs Overview
          </Typography>
          <Grid container spacing={2}>
            {summary.jobs.map((job) => (
              <Grid item xs={12} sm={6} md={4} key={job.name}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {job.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Targets: {job.target_count}
                    </Typography>
                    {job.scrape_interval && (
                      <Typography variant="body2" color="text.secondary">
                        Interval: {job.scrape_interval}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => navigate(`/jobs/${job.name}`)}>
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Box>
  );
}
