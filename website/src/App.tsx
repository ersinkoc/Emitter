import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { Layout } from '@/components/layout';
import { Home } from '@/pages/Home';
import { DocsLayout } from '@/pages/Docs';
import { Api } from '@/pages/Api';
import { Examples } from '@/pages/Examples';
import { 
  GettingStarted, 
  Subscribing, 
  Emitting, 
  Wildcards, 
  ErrorHandling, 
  Configuration, 
  Extending 
} from '@/pages/docs/index';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="docs" element={<DocsLayout />}>
              <Route index element={<GettingStarted />} />
              <Route path="subscribing" element={<Subscribing />} />
              <Route path="emitting" element={<Emitting />} />
              <Route path="wildcards" element={<Wildcards />} />
              <Route path="error-handling" element={<ErrorHandling />} />
              <Route path="configuration" element={<Configuration />} />
              <Route path="extending" element={<Extending />} />
            </Route>
            <Route path="api" element={<Api />} />
            <Route path="examples" element={<Examples />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
