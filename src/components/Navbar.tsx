"use client";

import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export const Navbar = () => {
  const { user, signInWithGoogle, signOut } = useAuth();

  return (
    <AppBar position="static">
      <Toolbar>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit', flexGrow: 1 }}>
          <Typography variant="h6" component="div">
            chronosd
          </Typography>
        </Link>
        {user ? (
          <Button color="inherit" onClick={signOut}>
            ログアウト
          </Button>
        ) : (
          <Button color="inherit" onClick={signInWithGoogle}>
            ログイン
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}; 
