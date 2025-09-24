'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import { fileHashRegistry } from '@/lib/contract';

export default function FileRegistryForm() {
  const [file, setFile] = useState<File | null>(null);
  const [wallet, setWallet] = useState<ethers.Signer | null>(null);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [fileHash, setFileHash] = useState<string>('');
  const [signature, setSignature] = useState<string>('');

  // Verification states
  const [verificationFile, setVerificationFile] = useState<File | null>(null);
  const [verificationAddress, setVerificationAddress] = useState<string>('');
  const [verificationResult, setVerificationResult] = useState<string>('');
  const [verificationHash, setVerificationHash] = useState<string>('');

  const connectMetaMask = async () => {
    try {
      setLoading(true);
      setStatus('Connecting to MetaMask...');

      const signer = await fileHashRegistry.connectWallet();
      if (signer) {
        const address = await signer.getAddress();
        setWallet(signer);
        setWalletAddress(address);
        setStatus(`Connected to wallet: ${address.slice(0, 6)}...${address.slice(-4)}`);
      } else {
        setStatus('MetaMask not found. Please install MetaMask.');
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setStatus('Error connecting to MetaMask');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setStatus('File selected. Generating hash...');

      try {
        const hash = await fileHashRegistry.generateFileHash(selectedFile);
        setFileHash(hash);
        setStatus(`File hash generated: ${hash.slice(0, 10)}...`);
      } catch (error) {
        console.error('Error generating hash:', error);
        setStatus('Error generating file hash');
      }
    }
  };

  const signFileHash = async () => {
    if (!wallet || !fileHash) return;

    try {
      setLoading(true);
      setStatus('Requesting signature...');

      const messageToSign = `Register file with hash: ${fileHash}`;
      const sig = await fileHashRegistry.signMessage(wallet, messageToSign);
      setSignature(sig);
      setStatus('File hash signed successfully');
    } catch (error) {
      console.error('Error signing message:', error);
      setStatus('Error signing message');
    } finally {
      setLoading(false);
    }
  };

  const registerFile = async () => {
    if (!wallet || !fileHash || !signature) return;

    try {
      setLoading(true);
      setStatus('Registering file on blockchain...');

      const tx = await fileHashRegistry.registerFile(wallet, fileHash, signature);
      setStatus(`Transaction sent: ${tx.hash}`);

      await tx.wait();
      setStatus('File registered successfully!');

      // Reset form
      setFile(null);
      setFileHash('');
      setSignature('');
    } catch (error: unknown) {
      console.error('Error registering file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to register file';
      setStatus(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const validateSignature = async () => {
    if (!fileHash || !signature || !walletAddress) return;

    try {
      setStatus('Validating signature...');
      const messageToSign = `Register file with hash: ${fileHash}`;
      const isValid = await fileHashRegistry.validateSignature(messageToSign, signature, walletAddress);

      if (isValid) {
        setStatus('✓ Signature is valid');
      } else {
        setStatus('✗ Signature is invalid');
      }
    } catch (error) {
      console.error('Error validating signature:', error);
      setStatus('Error validating signature');
    }
  };

  const handleVerificationFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setVerificationFile(selectedFile);
      setVerificationResult('File selected. Generating hash...');

      try {
        const hash = await fileHashRegistry.generateFileHash(selectedFile);
        setVerificationHash(hash);
        setVerificationResult(`File hash generated: ${hash.slice(0, 10)}...`);
      } catch (error) {
        console.error('Error generating verification hash:', error);
        setVerificationResult('Error generating file hash');
      }
    }
  };

  const verifyFileOnBlockchain = async () => {
    if (!verificationHash || !verificationAddress) {
      setVerificationResult('Please select a file and enter an address');
      return;
    }

    try {
      setVerificationResult('Verifying file on blockchain...');

      // Check if file exists and was signed by the address
      const fileRecord = await fileHashRegistry.getFileRecord(verificationHash) as {
        fileHash: string;
        timestamp: bigint;
        owner: string;
        signature: string;
      };

      if (fileRecord.owner === '0x0000000000000000000000000000000000000000') {
        setVerificationResult('❌ File not found on blockchain');
        return;
      }

      if (fileRecord.owner.toLowerCase() === verificationAddress.toLowerCase()) {
        setVerificationResult(`✅ File verified! Registered by ${verificationAddress} on ${new Date(Number(fileRecord.timestamp) * 1000).toLocaleString()}`);
      } else {
        setVerificationResult(`❌ File was not signed by ${verificationAddress}. Actually signed by: ${fileRecord.owner}`);
      }

    } catch (error) {
      console.error('Error verifying file:', error);
      setVerificationResult('Error verifying file on blockchain');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">File Hash Registry</h2>

      {/* Wallet Connection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">1. Connect Wallet</h3>
        {!wallet ? (
          <button
            onClick={connectMetaMask}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
          >
            {loading ? 'Connecting...' : 'Connect MetaMask'}
          </button>
        ) : (
          <div className="text-green-600">
            ✓ Connected: {walletAddress.slice(0, 10)}...{walletAddress.slice(-6)}
          </div>
        )}
      </div>

      {/* File Upload */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">2. Select File</h3>
        <input
          type="file"
          onChange={handleFileChange}
          disabled={!wallet}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
        />
        {file && (
          <div className="mt-2 text-sm text-gray-600">
            Selected: {file.name} ({Math.round(file.size / 1024)} KB)
          </div>
        )}
        {fileHash && (
          <div className="mt-2 text-xs text-gray-500 break-all">
            Hash: {fileHash}
          </div>
        )}
      </div>

      {/* Sign Hash */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">3. Sign File Hash</h3>
        <button
          onClick={signFileHash}
          disabled={!fileHash || loading || !!signature}
          className="bg-green-500 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded mr-3"
        >
          {loading ? 'Signing...' : signature ? 'Signed ✓' : 'Sign Hash'}
        </button>

        {signature && (
          <button
            onClick={validateSignature}
            className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded"
          >
            Validate Signature
          </button>
        )}
      </div>

      {/* Register File */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700">4. Register File</h3>
        <button
          onClick={registerFile}
          disabled={!signature || loading}
          className="bg-purple-500 hover:bg-purple-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
        >
          {loading ? 'Registering...' : 'Register on Blockchain'}
        </button>
      </div>

      {/* File Verification Section */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">File Verification</h2>

        {/* Upload File for Verification */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">1. Select File to Verify</h3>
          <input
            type="file"
            onChange={handleVerificationFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
          />
          {verificationFile && (
            <div className="mt-2 text-sm text-gray-600">
              Selected: {verificationFile.name} ({Math.round(verificationFile.size / 1024)} KB)
            </div>
          )}
          {verificationHash && (
            <div className="mt-2 text-xs text-gray-500 break-all">
              Hash: {verificationHash}
            </div>
          )}
        </div>

        {/* Address Input */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">2. Enter Expected Owner Address</h3>
          <input
            type="text"
            value={verificationAddress}
            onChange={(e) => setVerificationAddress(e.target.value)}
            placeholder="0x..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
          />
        </div>

        {/* Verify Button */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">3. Verify on Blockchain</h3>
          <button
            onClick={verifyFileOnBlockchain}
            disabled={!verificationHash || !verificationAddress}
            className="bg-orange-500 hover:bg-orange-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
          >
            Verify File
          </button>
        </div>

        {/* Verification Result */}
        {verificationResult && (
          <div className={`mt-6 p-4 rounded border ${
            verificationResult.includes('✅')
              ? 'bg-green-100 border-green-300'
              : verificationResult.includes('❌')
              ? 'bg-red-100 border-red-300'
              : 'bg-orange-50 border-orange-200'
          }`}>
            <h4 className={`font-semibold mb-2 ${
              verificationResult.includes('✅')
                ? 'text-green-800'
                : verificationResult.includes('❌')
                ? 'text-red-800'
                : 'text-orange-800'
            }`}>Verification Result:</h4>
            <p className={`text-sm ${
              verificationResult.includes('✅')
                ? 'text-green-700'
                : verificationResult.includes('❌')
                ? 'text-red-700'
                : 'text-orange-700'
            }`}>{verificationResult}</p>
          </div>
        )}
      </div>

      {/* Status */}
      {status && (
        <div className="mt-6 p-4 bg-gray-100 rounded">
          <h4 className="font-semibold text-gray-700 mb-2">Registration Status:</h4>
          <p className="text-sm text-gray-600">{status}</p>
        </div>
      )}
    </div>
  );
}