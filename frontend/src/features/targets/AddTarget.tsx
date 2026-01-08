import { useNavigate } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Button } from '@mui/material';
import ComputerIcon from '@mui/icons-material/Computer';
import WindowIcon from '@mui/icons-material/Window';
import CloudIcon from '@mui/icons-material/Cloud';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function AddTarget() {
  const navigate = useNavigate();

  const targetTypes = [
    {
      title: 'Linux Server',
      description: 'Add a Linux server with Node Exporter',
      icon: <ComputerIcon sx={{ fontSize: 64, mb: 2 }} />,
      path: '/add-target/linux',
      color: '#2196f3',
    },
    {
      title: 'Windows Server',
      description: 'Add a Windows server with Windows Exporter',
      icon: <WindowIcon sx={{ fontSize: 64, mb: 2 }} />,
      path: '/add-target/windows',
      color: '#00bcd4',
    },
    {
      title: 'Blackbox ICMP',
      description: 'Add an ICMP probe target for network monitoring',
      icon: <CloudIcon sx={{ fontSize: 64, mb: 2 }} />,
      path: '/add-target/blackbox',
      color: '#4caf50',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Add Target
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Select the type of target you want to add
      </Typography>

      <Grid container spacing={4} sx={{ mt: 2 }}>
        {targetTypes.map((type) => (
          <Grid item xs={12} md={4} key={type.title}>
            <Paper
              sx={{
                p: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => navigate(type.path)}
            >
              <Box sx={{ color: type.color }}>{type.icon}</Box>
              <Typography variant="h5" gutterBottom fontWeight="bold">
                {type.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {type.description}
              </Typography>
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  mt: 'auto',
                  bgcolor: type.color,
                  '&:hover': {
                    bgcolor: type.color,
                    filter: 'brightness(0.9)',
                  },
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(type.path);
                }}
              >
                Add {type.title}
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
