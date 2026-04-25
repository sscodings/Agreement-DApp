import React, { useEffect } from 'react'
import { useState } from 'react'
import { ethers } from "ethers";
import axios from 'axios';

const contractAddress = "0x663F3ad617193148711d28f5334eE4Ed07016602";

const abi = [
  "function agreementCount() view returns(uint)",
  "function createAgreement(address,string)",
  "function signAgreement(uint)",
  "function getAgreement(uint) view returns(tuple(uint id,address signerA,address signerB,bool signedByA,bool signedByB,string ipfsHash,uint createdAt))"
];



function App() {
  const [account,setAccount] = useState("");
  const [contract,setContract] = useState(null);
  const [agreements,setAgreements]=useState([]);
  const [file,setFile] = useState(null);
  const [signerB,setSignerB] = useState("");
  const [loading,setLoading] = useState(false);

  const connectWallet = async()=>{
    if(!window.ethereum){
      return alert("Install MetaMask");
    }

    const accounts = await window.ethereum.request({
      method:"eth_requestAccounts",
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const contractInstance = new ethers.Contract(
      contractAddress,
      abi,
      signer
    );

    setAccount(accounts[0]);
    setContract(contractInstance);

  }

  const uploadToIPFS = async()=>{
    const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";

    const data = new FormData();
    data.append("file",file);

    const res  = await axios.post(url,data,{
      headers:{
        "Content-Type":"multipart/form-data",
        pinata_api_key:"ba739e3fa91dd8e6ca87",
        pinata_secret_api_key:"800c4c12ec6845ea8faaf1cd08507a735ad80326fb116be85fa565d47830cbc9"
      },
    });

    return res.data.IpfsHash;
  }

  const createAgreement = async()=>{
    if(!file || !signerB || !contract){
      return;
    }

    try{
      setLoading(true);

      const hash = await uploadToIPFS();

      const tx = await contract.createAgreement(signerB,hash);
      await tx.wait();

      alert("Agreement Created");
      setFile(null);
      setsignerB("");

      loadAgreements();
    }catch(err){
      alert(err.reason||"Error creating argument");
    }

    setLoading(false);
  }

  const loadAgreements = async()=>{
    if(!contract){
      return;
    }

    const count = await contract.agreementCount();

    let temp = [];

    for(let i=1;i<=count;i++){
      const agr = await contract.getAgreement(i);

      temp.push({
        id:Number(agr.id),
        signerA:agr.signerA,
        signerB:agr.signerB,
        signedByA:agr.signedByA,
        signedByB:agr.signedByB,
        ipfsHash:agr.ipfsHash,
        createdAt:Number(agr.createdAt),
      });

    }
    setAgreements(temp.reverse());
  };

  const signAgreement = async(id)=>{
    if(!contract){
      return;
    }
    try{
      setLoading(true);
      const tx = await contract.signAgreement(id);
      await tx.wait();

      loadAgreements();
    }catch(err){
      alert(err.reason||"Error occured");
    }
  }

  const getFileUrl = (hash) => {
    return `https://gateway.pinata.cloud/ipfs/${hash}`;
  };

  useEffect(()=>{
    if(contract){
      loadAgreements();
    }
  },[contract]);

  const card = {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "16px",
    marginBottom: "20px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.3)"
  };

  const cardSmall = {
    ...card,
    padding: "10px 15px",
    display: "inline-block"
  };

  const input = {
    display: "block",
    width: "100%",
    padding: "10px",
    margin: "10px 0",
    borderRadius: "8px",
    border: "none",
    outline: "none"
  };

  const btnPrimary = {
    background: "linear-gradient(45deg, #3b82f6, #06b6d4)",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer",
    marginTop: "10px"
  };

  const btnSecondary = {
    background: "#22c55e",
    border: "none",
    padding: "8px 15px",
    borderRadius: "8px",
    color: "white",
    cursor: "pointer",
    marginTop: "10px"
  };

  const grid = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px"
  };

  const badge = (a) => ({
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    background: a.signedByA && a.signedByB ? "#22c55e" : "#f59e0b"
  });

  const short = (addr) =>
    addr.slice(0, 6) + "..." + addr.slice(-4);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a, #1e293b)",
      padding: "40px",
      fontFamily: "Arial",
      color: "white"
    }}>
      <h1 style={{ fontSize: "32px", marginBottom: "20px" }}>
        📜 Agreement DApp
      </h1>

      {/* Wallet */}
      {!account ? (
        <button style={btnPrimary} onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <div style={cardSmall}>
          🔗 Connected: {account.slice(0, 6)}...{account.slice(-4)}
        </div>
      )}

      {/* Create Agreement */}
      <div style={card}>
        <h2>Create Agreement</h2>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          style={input}
        />

        <input
          type="text"
          placeholder="Signer B Address"
          value={signerB}
          onChange={(e) => setSignerB(e.target.value)}
          style={input}
        />

        <button style={btnPrimary} onClick={createAgreement} disabled={loading}>
          {loading ? "Processing..." : "Create Agreement"}
        </button>
      </div>

      {/* Agreements */}
      <h2 style={{ marginTop: "30px" }}>All Agreements</h2>

      {agreements.length === 0 && <p>No agreements yet</p>}

      <div style={grid}>
        {agreements.map((a) => (
          <div key={a.id} style={card}>
            
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3>ID #{a.id}</h3>
              <span style={badge(a)}>
                {a.signedByA && a.signedByB ? "Completed" : "Pending"}
              </span>
            </div>

            <p><b>Signer A:</b> {short(a.signerA)}</p>
            <p><b>Signer B:</b> {short(a.signerB)}</p>

            <p>
              A: {a.signedByA ? "✔" : "❌"} | 
              B: {a.signedByB ? "✔" : "❌"}
            </p>

            <a
              href={getFileUrl(a.ipfsHash)}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#38bdf8" }}
            >
              📄 View Document
            </a>

            <button
              style={btnSecondary}
              onClick={() => signAgreement(a.id)}
              disabled={loading}
            >
              Sign
            </button>

          </div>
        ))}
      </div>
    </div>
  );

}

export default App
