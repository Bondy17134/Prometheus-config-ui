import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { targetApi } from '../../api/endpoints';
import type { BlackboxTarget } from '../../api/types';
import { CONNECTION_TYPES, PRIMARY_BACKUP_OPTIONS } from '../../api/types';

// Validation schema
const blackboxTargetSchema = z.object({
  linkName: z
    .string()
    .min(1, 'Link name is required')
    .regex(/^[a-zA-Z0-9-_]+$/, 'Link name can only contain letters, numbers, hyphens, and underscores'),
  ipAddress: z
    .string()
    .min(1, 'IP address is required')
    .regex(
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
      'Invalid IPv4 address'
    ),
  clientName: z.string().optional(),
  connectionType: z.string().optional(),
  primaryBackup: z.string().optional(),
});

type BlackboxTargetForm = z.infer<typeof blackboxTargetSchema>;

const steps = ['Enter Link Details', 'Review & Submit', 'Complete'];

export default function AddBlackboxTarget() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    watch,
    setValue,
  } = useForm<BlackboxTargetForm>({
    resolver: zodResolver(blackboxTargetSchema),
    defaultValues: {
      linkName: '',
      ipAddress: '',
      clientName: '',
      connectionType: '',
      primaryBackup: '',
    },
  });

  const connectionType = watch('connectionType');
  const primaryBackup = watch('primaryBackup');

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const onSubmit = async (data: BlackboxTargetForm) => {
    if (activeStep === 0) {
      // Move to review step
      handleNext();
      return;
    }

    // Submit to API
    setLoading(true);
    setError(null);

    try {
      const target: BlackboxTarget = {
        link_name: data.linkName,
        ip_address: data.ipAddress,
        client_name: data.clientName || undefined,
        connection_type: data.connectionType || undefined,
        primary_backup: data.primaryBackup || undefined,
      };

      const response = await targetApi.addBlackboxTarget(target);

      if (response.success) {
        setSuccess(true);
        handleNext();
      } else {
        setError(response.message || 'Failed to add target');
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail ||
        err.message ||
        'Failed to add Blackbox target. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    const values = getValues();

    switch (activeStep) {
      case 0:
        return (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Typography variant="h6" gutterBottom>
              Internet Link / ICMP Probe Details
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Add a new internet link for ICMP (ping) monitoring
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Link Name"
                  {...register('linkName')}
                  error={!!errors.linkName}
                  helperText={errors.linkName?.message || 'Descriptive name (e.g., Office-NBN, Client-Backup)'}
                  margin="normal"
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Client Name (Optional)"
                  {...register('clientName')}
                  error={!!errors.clientName}
                  helperText={errors.clientName?.message || 'For filtering/grouping'}
                  margin="normal"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="IP Address to Probe"
                  {...register('ipAddress')}
                  error={!!errors.ipAddress}
                  helperText={errors.ipAddress?.message || 'Public IP address or gateway to monitor'}
                  margin="normal"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="connection-type-label">Connection Type</InputLabel>
                  <Select
                    labelId="connection-type-label"
                    label="Connection Type"
                    value={connectionType}
                    onChange={(e) => setValue('connectionType', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {CONNECTION_TYPES.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="primary-backup-label">Primary / Backup</InputLabel>
                  <Select
                    labelId="primary-backup-label"
                    label="Primary / Backup"
                    value={primaryBackup}
                    onChange={(e) => setValue('primaryBackup', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {PRIMARY_BACKUP_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Alert severity="info" sx={{ mt: 2 }}>
              This will add an ICMP (ping) probe to monitor network connectivity. The target will be monitored via the Blackbox Exporter.
            </Alert>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button onClick={() => navigate('/')}>Cancel</Button>
              <Button type="submit" variant="contained">
                Next
              </Button>
            </Box>
          </Box>
        );

      case 1:
        return (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Typography variant="h6" gutterBottom>
              Review Link Details
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Please verify the information before submitting
            </Typography>

            <Paper variant="outlined" sx={{ p: 3, my: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Link Name
                  </Typography>
                  <Typography variant="body1">{values.linkName}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Client Name
                  </Typography>
                  <Typography variant="body1">{values.clientName || 'N/A'}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    IP Address to Probe
                  </Typography>
                  <Typography variant="body1">{values.ipAddress}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Connection Type
                  </Typography>
                  <Typography variant="body1">{values.connectionType || '-'}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Primary / Backup
                  </Typography>
                  <Typography variant="body1">{values.primaryBackup || '-'}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Target String (added to blackbox.json)
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', bgcolor: '#f5f5f5', p: 1 }}>
                    {values.ipAddress}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <Alert severity="warning" sx={{ mb: 2 }}>
              This will modify blackbox.json and commit the changes to Git. The change will be deployed automatically via GitHub Actions.
            </Alert>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button onClick={handleBack} disabled={loading}>
                Back
              </Button>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Submit'}
              </Button>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 80, mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Successfully Added!
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Blackbox ICMP probe <strong>{values.linkName}</strong> has been added to monitoring.
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Target: <code>{values.linkName}/{values.ipAddress}</code>
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              The configuration has been committed to Git and will be deployed automatically.
            </Typography>

            <Box sx={{ mt: 4 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/add-target/blackbox')}
                sx={{ mr: 2 }}
              >
                Add Another Link
              </Button>
              <Button variant="contained" onClick={() => navigate('/')}>
                Go to Dashboard
              </Button>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Add Internet Link / ICMP Probe
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Monitor network connectivity by adding ICMP (ping) probes
      </Typography>

      <Paper sx={{ p: 4, mt: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent()}
      </Paper>
    </Box>
  );
}
