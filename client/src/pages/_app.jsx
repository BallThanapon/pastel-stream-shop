import React from 'react';
import Head from 'next/head';
import { ThemeModeProvider } from '../contexts/ThemeModeContext';
import { AuthProvider } from '../contexts/AuthContext';
import Layout from '../components/Layout';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>PastelStream | ร้านขายแอปสตรีมมิ่งพรีเมียมออนไลน์ ราคาสุดคุ้ม</title>
      </Head>
      <ThemeModeProvider>
        <AuthProvider>
          <Layout>
            <Component {...pageProps} />
          </Layout>
        </AuthProvider>
      </ThemeModeProvider>
    </>
  );
}
