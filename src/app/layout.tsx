"use client";

import { PrivyProvider } from "@privy-io/react-auth";
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana";

const solanaConnectors = toSolanaWalletConnectors();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
  if (!appId) {
    return (
      <html lang="en">
        <body style={{ background: "#2d5a1b", color: "white", padding: 40 }}>
          <h1>Missing NEXT_PUBLIC_PRIVY_APP_ID</h1>
          <p>Copy .env.example to .env.local and fill in your Privy app ID.</p>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <PrivyProvider
          appId={appId}
          config={{
            loginMethods: ["wallet"],
            appearance: {
              theme: "dark",
              accentColor: "#2ecc71",
            },
            embeddedWallets: {
              createOnLogin: "users-without-wallets",
            },
            externalWallets: {
              solana: { connectors: solanaConnectors },
            },
          }}
        >
          {children}
        </PrivyProvider>
      </body>
    </html>
  );
}
