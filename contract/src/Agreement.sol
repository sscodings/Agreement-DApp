// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AgreementLocker{
    uint public agreementCount;

    struct Agreement{
        uint id;
        address signerA;
        address signerB;
        bool signedByA;
        bool signedByB;
        string ipfsHash;
        uint createdAt;
    }

    mapping(uint=>Agreement) public agreements;

    event AgreementCreated(
        uint id,
        address signerA,
        address signerB,
        string ipfsHash
    );

    event AgreementSigned(uint id, address signer);

    function createAgreement(address _signerB, string memory _ipfsHash) public{
        agreementCount++;

        agreements[agreementCount] = Agreement({
            id:agreementCount,
            signerA:msg.sender,
            signerB:_signerB,
            signedByA:false,
            signedByB:false,
            ipfsHash:_ipfsHash,
            createdAt:block.timestamp
        });

        emit AgreementCreated(agreementCount, msg.sender, _signerB, _ipfsHash);

    }

    function signAgreement(uint _id) public{
        Agreement storage agr = agreements[_id];
        require(agr.id!=0,"Agreement does not exist");

        require(msg.sender==agr.signerA || msg.sender==agr.signerB, "Not authorised");

        if(msg.sender==agr.signerA){
            require(!agr.signedByA, "Already signed");
            agr.signedByA = true;
        }

        if(msg.sender==agr.signerB){
            require(!agr.signedByB,"Already signed");
            agr.signedByB = true;
        }

        emit AgreementSigned(_id, msg.sender);
    }

    function getAgreement(uint _id) public view returns(Agreement memory){
        require(agreements[_id].id!=0,"Invalid agreement");
        return agreements[_id];

    }

}