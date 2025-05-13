import { Inter } from 'next/font/google';
import { AppBar, Toolbar, Typography, Container, Box } from '@mui/material';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'chronosd - 社内向け予定調整アプリ',
  description: '社内および社外の参加者の予定を調整するためのWebアプリケーション',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              chronosd
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg">
          <Box sx={{ my: 4 }}>
            {children}
          </Box>
        </Container>
      </body>
    </html>
  );
}
