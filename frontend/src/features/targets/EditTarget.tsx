import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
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
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { targetApi } from '../../api/endpoints';
import type { NodeTarget, WindowsTarget, BlackboxTarget } from '../../api/types';
import { CONNECTION_TYPES, PRIMARY_BACKUP_OPTIONS } from '../../api/types';

// Validation schemas
const nodeTargetSchema = z.object({
  hostname: z
    .string()
    .min(1, 'Hostname is required')
    .regex(/^[a-zA-Z0-9-_.]+$/, 'Hostname can only contain letters, numbers, hyphens, dots, and underscores'),
  ipAddress: z
    .string()
    .min(1, 'IP address is required')
    .regex(
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
      'Invalid IPv4 address'
    ),
  port: z
    .number()
    .int()
    .min(1, 'Port must be between 1 and 65535')
    .max(65535, 'Port must be between 1 and 65535'),
  client: z.string().min(1, 'Client name is required'),
  connectionType: z.string().optional(),
  primaryBackup: z.string().optional(),
});

const windowsTargetSchema = nodeTargetSchema;

const blackboxTargetSchema = z.object({
  linkName: z.string().min(1, 'Link name is required'),
  ipAddress: z
    .string()
    .min(1, 'IP address is required')
    .regex(
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
      'Invalid IPv4 address'
    ),
  connectionType: z.string().optional(),
  primaryBackup: z.string().optional(),
});

type NodeForm = z.infer<typeof nodeTargetSchema>;
type BlackboxForm = z.infer<typeof blackboxTargetSchema>;
type TargetForm = Partial<NodeForm> & Partial<BlackboxForm>;

export default function EditTarget() {
  const navigate = useNavigate();
  const { type, index } = useParams<{ type: string; index: string }>();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const targetData = location.state?.target;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TargetForm>({
    resolver: zodResolver(
      type === 'blackbox' ? blackboxTargetSchema : type === 'node' ? nodeTargetSchema : windowsTargetSchema
    ),
    defaultValues: {
      hostname: '',
      ipAddress: '',
      port: type === 'node' ? 9100 : 9182,
      client: '',
      linkName: '',
      connectionType: '',
      primaryBackup: '',
    },
  });

  const connectionType = watch('connectionType');
  const primaryBackup = watch('primaryBackup');

  useEffect(() => {
    if (targetData) {
      if (type === 'blackbox') {
        setValue('linkName', targetData.link_name || '');
        setValue('ipAddress', targetData.ip_address || '');
      } else {
        setValue('hostname', targetData.hostname || '');
        setValue('ipAddress', targetData.ip_address || '');
        setValue('port', targetData.port || (type === 'node' ? 9100 : 9182));
        setValue('client', targetData.client || '');
      }
      setValue('connectionType', targetData.connection_type || '');
      setValue('primaryBackup', targetData.primary_backup || '');
    }
  }, [targetData, setValue, type]);

  const onSubmit = async (data: TargetForm) => {
    setLoading(true);
    setError(null);

    try {
      const targetIndex = parseInt(index || '0', 10);

      if (type === 'node') {
        const target: NodeTarget = {
          hostname: data.hostname!,
          ip_address: data.ipAddress!,
          port: data.port!,
          client: data.client!,
          connection_type: data.connectionType || undefined,
          primary_backup: data.primaryBackup || undefined,
        };
        await targetApi.updateNodeTarget(targetIndex, target);
      } else if (type === 'windows') {
        const target: WindowsTarget = {
          hostname: data.hostname!,
          ip_address: data.ipAddress!,
          port: data.port!,
          client: data.client!,
          connection_type: data.connectionType || undefined,
          primary_backup: data.primaryBackup || undefined,
        };
        await targetApi.updateWindowsTarget(targetIndex, target);
      } else if (type === 'blackbox') {
        const target: BlackboxTarget = {
          link_name: data.linkName!,
          ip_address: data.ipAddress!,
          connection_type: data.connectionType || undefined,
          primary_backup: data.primaryBackup || undefined,
        };
        await targetApi.updateBlackboxTarget(targetIndex, target);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/targets');
      }, 1500);
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail ||
        err.message ||
        'Failed to update target. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!targetData) {
    return (
      <Box>
        <Alert severity="error">
          Target data not found. Please navigate from the target list.
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/targets')}
          sx={{ mt: 2 }}
        >
          Back to Targets
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/targets')}
        sx={{ mb: 3 }}
      >
        Back to Targets
      </Button>

      <Typography variant="h4" gutterBottom>
        Edit {type === 'node' ? 'Linux Server' : type === 'windows' ? 'Windows Server' : 'Blackbox ICMP Target'}
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Update the {type === 'blackbox' ? 'target' : 'server'} configuration
      </Typography>

      <Paper sx={{ p: 4, mt: 3 }}>
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Target updated successfully! Redirecting...
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            {type === 'blackbox' ? (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Link Name"
                    {...register('linkName')}
                    error={!!errors.linkName}
                    helperText={errors.linkName?.message || 'Descriptive name for the target'}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="IP Address"
                    {...register('ipAddress')}
                    error={!!errors.ipAddress}
                    helperText={errors.ipAddress?.message || 'IPv4 address'}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Hostname"
                    {...register('hostname')}
                    error={!!errors.hostname}
                    helperText={errors.hostname?.message || 'Server hostname'}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Client Name"
                    {...register('client')}
                    error={!!errors.client}
                    helperText={errors.client?.message || 'Client or company name'}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>

                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    label="IP Address"
                    {...register('ipAddress')}
                    error={!!errors.ipAddress}
                    helperText={errors.ipAddress?.message || 'IPv4 address'}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Port"
                    type="number"
                    {...register('port', { valueAsNumber: true })}
                    error={!!errors.port}
                    helperText={errors.port?.message || `Default: ${type === 'node' ? 9100 : 9182}`}
                    margin="normal"
                    disabled={loading || success}
                  />
                </Grid>
              </>
            )}

            {type === 'blackbox' && (
              <>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal" disabled={loading || success}>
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
                      {CONNECTION_TYPES.map((connType) => (
                        <MenuItem key={connType} value={connType}>
                          {connType}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal" disabled={loading || success}>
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
              </>
            )}
          </Grid>

          <Alert severity="warning" sx={{ mt: 3 }}>
            This will modify the configuration files and commit the changes to Git.
          </Alert>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button onClick={() => navigate('/targets')} disabled={loading || success}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading || success}>
              {loading ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
