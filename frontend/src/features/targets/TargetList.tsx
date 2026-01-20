import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { targetApi } from '../../api/endpoints';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`target-tabpanel-${index}`}
      aria-labelledby={`target-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function TargetList() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    type: 'node' | 'windows' | 'blackbox' | null;
    index: number | null;
    name: string;
  }>({ open: false, type: null, index: null, name: '' });

  const [targets, setTargets] = useState<{
    node: any[];
    windows: any[];
    blackbox: any[];
  }>({
    node: [],
    windows: [],
    blackbox: [],
  });

  const loadTargets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await targetApi.getAllTargets();
      // API client already extracts response.data, so 'data' is the actual targets object
      setTargets(data || { node: [], windows: [], blackbox: [] });
    } catch (err: any) {
      console.error('Error loading targets:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load targets');
      // Set empty targets on error to prevent undefined errors
      setTargets({ node: [], windows: [], blackbox: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTargets();
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setSearchTerm('');
  };

  const handleDeleteClick = (type: 'node' | 'windows' | 'blackbox', index: number, name: string) => {
    setDeleteDialog({ open: true, type, index, name });
  };

  const handleDeleteConfirm = async () => {
    if (deleteDialog.type === null || deleteDialog.index === null) return;

    try {
      setError(null);
      setSuccessMessage(null);

      const targetName = deleteDialog.name;

      if (deleteDialog.type === 'node') {
        await targetApi.deleteNodeTarget(deleteDialog.index);
      } else if (deleteDialog.type === 'windows') {
        await targetApi.deleteWindowsTarget(deleteDialog.index);
      } else if (deleteDialog.type === 'blackbox') {
        await targetApi.deleteBlackboxTarget(deleteDialog.index);
      }

      setDeleteDialog({ open: false, type: null, index: null, name: '' });
      setSuccessMessage(`Successfully deleted target: ${targetName}`);
      loadTargets();

      // Auto-hide success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to delete target');
    }
  };

  const handleEdit = (type: 'node' | 'windows', target: any) => {
    // Navigate to edit page with target data
    navigate(`/edit-target/${type}/${target.index}`, { state: { target } });
  };

  const filterTargets = (targetList: any[], type: 'node' | 'windows' | 'blackbox') => {
    if (!searchTerm) return targetList;

    return targetList.filter((target) => {
      const searchLower = searchTerm.toLowerCase();

      if (type === 'blackbox') {
        return (
          target.link_name?.toLowerCase().includes(searchLower) ||
          target.ip_address?.toLowerCase().includes(searchLower)
        );
      } else {
        return (
          target.hostname?.toLowerCase().includes(searchLower) ||
          target.client?.toLowerCase().includes(searchLower) ||
          target.ip_address?.toLowerCase().includes(searchLower)
        );
      }
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'node':
        return 'primary';
      case 'windows':
        return 'secondary';
      case 'blackbox':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Manage Targets
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View, edit, and delete monitoring targets
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/add-target')}
        >
          Add Target
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Linux Servers (${targets.node.length})`} />
          <Tab label={`Windows Servers (${targets.windows.length})`} />
          <Tab label={`Blackbox ICMP (${targets.blackbox.length})`} />
        </Tabs>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <TextField
          fullWidth
          placeholder="Search targets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <TabPanel value={tabValue} index={0}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hostname</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>Port</TableCell>
                  <TableCell>Connection</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filterTargets(targets.node, 'node').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary">No Linux servers found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filterTargets(targets.node, 'node').map((target) => (
                    <TableRow key={target.index} hover>
                      <TableCell>{target.hostname}</TableCell>
                      <TableCell>{target.client}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{target.ip_address}</TableCell>
                      <TableCell>{target.port}</TableCell>
                      <TableCell>
                        {target.connection_type ? (
                          <Chip label={target.connection_type} size="small" variant="outlined" />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {target.primary_backup ? (
                          <Chip
                            label={target.primary_backup}
                            size="small"
                            color={target.primary_backup === 'Primary' ? 'info' : 'default'}
                            variant="outlined"
                          />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label="Node Exporter" color={getTypeColor('node')} size="small" />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit('node', target)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteClick('node', target.index, target.hostname)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hostname</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>Port</TableCell>
                  <TableCell>Connection</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filterTargets(targets.windows, 'windows').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary">No Windows servers found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filterTargets(targets.windows, 'windows').map((target) => (
                    <TableRow key={target.index} hover>
                      <TableCell>{target.hostname}</TableCell>
                      <TableCell>{target.client}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{target.ip_address}</TableCell>
                      <TableCell>{target.port}</TableCell>
                      <TableCell>
                        {target.connection_type ? (
                          <Chip label={target.connection_type} size="small" variant="outlined" />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {target.primary_backup ? (
                          <Chip
                            label={target.primary_backup}
                            size="small"
                            color={target.primary_backup === 'Primary' ? 'info' : 'default'}
                            variant="outlined"
                          />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label="Windows Exporter" color={getTypeColor('windows')} size="small" />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit('windows', target)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteClick('windows', target.index, target.hostname)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Link Name</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>Connection</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filterTargets(targets.blackbox, 'blackbox').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography color="text.secondary">No Blackbox probes found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filterTargets(targets.blackbox, 'blackbox').map((target) => (
                    <TableRow key={target.index} hover>
                      <TableCell>{target.link_name}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{target.ip_address}</TableCell>
                      <TableCell>
                        {target.connection_type ? (
                          <Chip label={target.connection_type} size="small" variant="outlined" />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {target.primary_backup ? (
                          <Chip
                            label={target.primary_backup}
                            size="small"
                            color={target.primary_backup === 'Primary' ? 'info' : 'default'}
                            variant="outlined"
                          />
                        ) : (
                          <Typography color="text.secondary" variant="body2">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label="ICMP Probe" color={getTypeColor('blackbox')} size="small" />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleDeleteClick('blackbox', target.index, target.link_name)
                            }
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, type: null, index: null, name: '' })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the target <strong>{deleteDialog.name}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            This will modify the configuration files and create a Git commit. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, type: null, index: null, name: '' })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
