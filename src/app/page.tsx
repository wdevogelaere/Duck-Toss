"use client";

import { usePrivy, useSolanaWallets } from "@privy-io/react-auth";
import { useCallback, useEffect, useState } from "react";
import {
  Connection,
  PublicKey,
  Transaction,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync,
  createTransferInstruction,
  getAccount,
} from "@solana/spl-token";
import DuckToss from "@/components/DuckToss";

const RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
  "https://api.mainnet-beta.solana.com";
const TOKEN_MINT = process.env.NEXT_PUBLIC_TOKEN_MINT || "";
const MIN_TOKENS_LOGIN = Number(
  process.env.NEXT_PUBLIC_MIN_TOKENS_LOGIN || "100000000"
);
const TOKENS_PER_TOSS = Number(
  process.env.NEXT_PUBLIC_TOKENS_PER_TOSS || "50000000"
);
const TREASURY_WALLET = process.env.NEXT_PUBLIC_TREASURY_WALLET || "";
const TOKEN_DECIMALS = 6;

function formatTokens(raw: number): number {
  return raw / 10 ** TOKEN_DECIMALS;
}

export default function Home() {
  const { ready, authenticated, login, logout } = usePrivy();
  const { wallets } = useSolanaWallets();
  const [tokenBalance, setTokenBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tossStatus, setTossStatus] = useState("");

  const solanaWallet = wallets[0];

  const fetchBalance = useCallback(async () => {
    if (!solanaWallet?.address || !TOKEN_MINT) {
      setTokenBalance(null);
      return;
    }

    try {
      const connection = new Connection(RPC_URL);
      const owner = new PublicKey(solanaWallet.address);
      const mint = new PublicKey(TOKEN_MINT);
      const ata = getAssociatedTokenAddressSync(mint, owner);

      try {
        const account = await getAccount(connection, ata);
        setTokenBalance(Number(account.amount));
      } catch {
        // Token account doesn't exist - balance is 0
        setTokenBalance(0);
      }
    } catch (err) {
      console.error("Failed to fetch balance:", err);
      setTokenBalance(0);
    }
  }, [solanaWallet?.address]);

  // Fetch balance on wallet connect and periodically
  useEffect(() => {
    if (authenticated && solanaWallet?.address) {
      fetchBalance();
      const interval = setInterval(fetchBalance, 15_000);
      return () => clearInterval(interval);
    }
  }, [authenticated, solanaWallet?.address, fetchBalance]);

  const handleToss = useCallback(async (): Promise<boolean> => {
    if (!solanaWallet?.address || !TOKEN_MINT || !TREASURY_WALLET) {
      setError("Wallet or config not ready");
      return false;
    }

    if (tokenBalance !== null && tokenBalance < TOKENS_PER_TOSS) {
      setError(
        `Need ${formatTokens(TOKENS_PER_TOSS)} tokens to toss. You have ${formatTokens(tokenBalance)}.`
      );
      return false;
    }

    setTossStatus("Requesting approval...");
    setError("");

    try {
      const connection = new Connection(RPC_URL);
      const owner = new PublicKey(solanaWallet.address);
      const mint = new PublicKey(TOKEN_MINT);
      const treasury = new PublicKey(TREASURY_WALLET);

      const fromAta = getAssociatedTokenAddressSync(mint, owner);
      const toAta = getAssociatedTokenAddressSync(mint, treasury);

      const transferIx = createTransferInstruction(
        fromAta,
        toAta,
        owner,
        BigInt(TOKENS_PER_TOSS)
      );

      const tx = new Transaction().add(transferIx);
      tx.feePayer = owner;

      const { blockhash } = await connection.getLatestBlockhash();
      tx.recentBlockhash = blockhash;

      setTossStatus("Sign the transaction...");

      // Use Privy wallet to sign and send
      const signedTx = await solanaWallet.signTransaction(tx);
      const sig = await connection.sendRawTransaction(signedTx.serialize());
      await connection.confirmTransaction(sig, "confirmed");

      setTossStatus("");

      // Refresh balance after successful transfer
      await fetchBalance();
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Transaction failed";
      if (
        message.includes("User rejected") ||
        message.includes("cancelled")
      ) {
        setError("Transaction cancelled");
      } else {
        setError(`Transaction failed: ${message}`);
      }
      setTossStatus("");
      return false;
    }
  }, [solanaWallet, tokenBalance, fetchBalance]);

  // Not ready yet
  if (!ready) {
    return (
      <div style={styles.container}>
        <div style={styles.spinner}>Loading...</div>
      </div>
    );
  }

  // Not authenticated - show connect button
  if (!authenticated) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>🦆 Duck Toss</h1>
          <p style={styles.subtitle}>
            Connect your Solana wallet to play.
            <br />
            Minimum {formatTokens(MIN_TOKENS_LOGIN)} tokens required.
          </p>
          <button
            onClick={login}
            style={styles.connectBtn}
            onMouseOver={(e) =>
              (e.currentTarget.style.background = "#27ae60")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.background = "#2ecc71")
            }
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  // Authenticated but checking balance
  if (tokenBalance === null) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>🦆 Duck Toss</h1>
          <div style={styles.spinner}>Checking token balance...</div>
        </div>
      </div>
    );
  }

  // Token gate: not enough tokens to enter
  if (tokenBalance < MIN_TOKENS_LOGIN) {
    const needed = MIN_TOKENS_LOGIN - tokenBalance;
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>🦆 Duck Toss</h1>
          <p style={styles.gateMsg}>
            You need at least{" "}
            <strong>{formatTokens(MIN_TOKENS_LOGIN)} tokens</strong> to play.
          </p>
          <p style={styles.balanceText}>
            Your balance: {formatTokens(tokenBalance)} tokens
          </p>
          <p style={styles.neededText}>
            Need {formatTokens(needed)} more tokens
          </p>
          <button onClick={logout} style={styles.logoutBtn}>
            Disconnect
          </button>
        </div>
      </div>
    );
  }

  // Passed gate - show game
  return (
    <div style={{ position: "relative" }}>
      {tossStatus && <div style={styles.tossOverlay}>{tossStatus}</div>}
      {error && (
        <div style={styles.errorBanner} onClick={() => setError("")}>
          {error} (click to dismiss)
        </div>
      )}
      <div style={styles.topBar}>
        <span style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
          {solanaWallet?.address?.slice(0, 4)}...
          {solanaWallet?.address?.slice(-4)}
        </span>
        <button onClick={logout} style={styles.disconnectBtn}>
          Disconnect
        </button>
      </div>
      <DuckToss
        onToss={handleToss}
        tokenBalance={formatTokens(tokenBalance)}
        tokensPerToss={formatTokens(TOKENS_PER_TOSS)}
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: "#2d5a1b",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: "60px 40px",
    textAlign: "center",
    maxWidth: 420,
  },
  title: {
    fontSize: 48,
    color: "#fff",
    marginBottom: 20,
    margin: "0 0 20px",
  },
  subtitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 16,
    lineHeight: 1.5,
    marginBottom: 30,
  },
  connectBtn: {
    background: "#2ecc71",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    padding: "16px 40px",
    fontSize: 18,
    fontWeight: "bold",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  spinner: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 18,
  },
  gateMsg: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 12,
  },
  balanceText: {
    color: "#2ecc71",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  neededText: {
    color: "#e74c3c",
    fontSize: 16,
    marginBottom: 24,
  },
  logoutBtn: {
    background: "transparent",
    color: "rgba(255,255,255,0.6)",
    border: "1px solid rgba(255,255,255,0.3)",
    borderRadius: 8,
    padding: "10px 24px",
    fontSize: 14,
    cursor: "pointer",
  },
  topBar: {
    position: "absolute",
    top: 0,
    right: 0,
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 16px",
  },
  disconnectBtn: {
    background: "rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.7)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 6,
    padding: "6px 14px",
    fontSize: 12,
    cursor: "pointer",
  },
  tossOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    zIndex: 1000,
  },
  errorBanner: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    background: "#e74c3c",
    color: "#fff",
    padding: "12px 20px",
    textAlign: "center",
    fontSize: 14,
    zIndex: 1001,
    cursor: "pointer",
  },
};
