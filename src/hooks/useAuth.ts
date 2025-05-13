"use client";

import { useState, useEffect } from "react";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { app } from "@/lib/firebase/config";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);

      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      provider.addScope("https://www.googleapis.com/auth/calendar");
      provider.addScope("https://www.googleapis.com/auth/calendar.events");
      provider.addScope("https://www.googleapis.com/auth/calendar.readonly");

      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error("アクセストークンの取得に失敗しました");
      }

      // アクセストークンをローカルストレージに保存
      localStorage.setItem("googleAccessToken", credential.accessToken);
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);

      const auth = getAuth(app);
      await auth.signOut();
      localStorage.removeItem("googleAccessToken");
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getAccessToken = async () => {
    if (!user) {
      throw new Error("ユーザーが認証されていません");
    }

    try {
      // ローカルストレージからアクセストークンを取得
      const accessToken = localStorage.getItem("googleAccessToken");
      if (!accessToken) {
        // アクセストークンがない場合は再認証
        await signInWithGoogle();
        return localStorage.getItem("googleAccessToken") || "";
      }

      return accessToken;
    } catch (error) {
      setError(error as Error);
      throw error;
    }
  };

  return {
    user,
    loading,
    error,
    signInWithGoogle,
    signOut,
    getAccessToken,
  };
};
