import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/layout/Layout';
import Dashboard from './features/dashboard/Dashboard';
import AddLinuxServer from './features/workflows/AddLinuxServer';
import AddBlackboxTarget from './features/workflows/AddBlackboxTarget';
import AddWindowsServer from './features/workflows/AddWindowsServer';
import TargetList from './features/targets/TargetList';
import EditTarget from './features/targets/EditTarget';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/targets" element={<TargetList />} />
            <Route path="/edit-target/:type/:index" element={<EditTarget />} />
            <Route
              path="/add-target"
              element={
                <div>
                  <h1>Add Target - Coming Soon</h1>
                </div>
              }
            />
            <Route
              path="/add-target/linux"
              element={<AddLinuxServer />}
            />
            <Route
              path="/add-target/windows"
              element={<AddWindowsServer />}
            />
            <Route
              path="/add-target/blackbox"
              element={<AddBlackboxTarget />}
            />
            <Route
              path="/jobs/:jobName"
              element={
                <div>
                  <h1>Job Details - Coming Soon</h1>
                </div>
              }
            />
            <Route
              path="/settings"
              element={
                <div>
                  <h1>Settings - Coming Soon</h1>
                </div>
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
