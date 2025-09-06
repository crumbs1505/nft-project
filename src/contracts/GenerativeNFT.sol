// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract GenerativeNFT is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard {
    using Strings for uint256;
    
    // State variables
    uint256 private _tokenIdCounter;
    uint256 public constant MAX_SUPPLY = 10000;
    bool public mintActive = true;
    
    // Mappings
    mapping(address => bool) public hasMinted;
    mapping(uint256 => string) private _tokenIPFSHashes;
    mapping(uint256 => address) public tokenCreators;
    
    // Events
    event NFTMinted(
        address indexed to, 
        uint256 indexed tokenId, 
        string ipfsHash,
        uint256 timestamp
    );
    
    event MintStatusChanged(bool active);
    event ContractWithdrawn(address indexed owner, uint256 amount);
    
    // Errors (Gas efficient)
    error MintingNotActive();
    error MaxSupplyReached();
    error AlreadyMinted();
    error EmptyIPFSHash();
    error TokenDoesNotExist();
    error WithdrawalFailed();
    
    constructor() ERC721("PersonalizedGenerativeArt", "PGA") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a personalized NFT with IPFS metadata
     * @param ipfsHash The IPFS hash containing the NFT metadata
     */
    function mintPersonalizedNFT(string memory ipfsHash) 
        external 
        nonReentrant 
    {
        if (!mintActive) revert MintingNotActive();
        if (_tokenIdCounter >= MAX_SUPPLY) revert MaxSupplyReached();
        if (hasMinted[msg.sender]) revert AlreadyMinted();
        if (bytes(ipfsHash).length == 0) revert EmptyIPFSHash();
        
        _tokenIdCounter++;
        uint256 newTokenId = _tokenIdCounter;
        
        // Update mappings
        hasMinted[msg.sender] = true;
        _tokenIPFSHashes[newTokenId] = ipfsHash;
        tokenCreators[newTokenId] = msg.sender;
        
        // Mint NFT
        _safeMint(msg.sender, newTokenId);
        
        // Set token URI
        string memory fullTokenURI = string(abi.encodePacked("ipfs://", ipfsHash));
        _setTokenURI(newTokenId, fullTokenURI);
        
        emit NFTMinted(msg.sender, newTokenId, ipfsHash, block.timestamp);
    }
    
    /**
     * @dev Owner can mint NFTs to specific addresses (for airdrops, etc.)
     * @param to Address to mint to
     * @param ipfsHash IPFS hash for the metadata
     */
    function ownerMint(address to, string memory ipfsHash) 
        external 
        onlyOwner 
    {
        if (_tokenIdCounter >= MAX_SUPPLY) revert MaxSupplyReached();
        if (bytes(ipfsHash).length == 0) revert EmptyIPFSHash();
        
        _tokenIdCounter++;
        uint256 newTokenId = _tokenIdCounter;
        
        _tokenIPFSHashes[newTokenId] = ipfsHash;
        tokenCreators[newTokenId] = to;
        
        _safeMint(to, newTokenId);
        
        string memory fullTokenURI = string(abi.encodePacked("ipfs://", ipfsHash));
        _setTokenURI(newTokenId, fullTokenURI);
        
        emit NFTMinted(to, newTokenId, ipfsHash, block.timestamp);
    }
    
    /**
     * @dev Get the IPFS hash for a specific token
     * @param tokenId The token ID to query
     * @return The IPFS hash
     */
    function getTokenIPFSHash(uint256 tokenId) 
        external 
        view 
        returns (string memory) 
    {
        if (!_exists(tokenId)) revert TokenDoesNotExist();
        return _tokenIPFSHashes[tokenId];
    }
    
    /**
     * @dev Get the creator of a specific token
     * @param tokenId The token ID to query
     * @return The creator address
     */
    function getTokenCreator(uint256 tokenId) 
        external 
        view 
        returns (address) 
    {
        if (!_exists(tokenId)) revert TokenDoesNotExist();
        return tokenCreators[tokenId];
    }
    
    /**
     * @dev Get total supply of minted tokens
     * @return Current total supply
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter;
    }
    
    /**
     * @dev Get remaining supply
     * @return Remaining tokens that can be minted
     */
    function remainingSupply() external view returns (uint256) {
        return MAX_SUPPLY - _tokenIdCounter;
    }
    
    /**
     * @dev Get all token IDs owned by an address
     * @param owner The address to query
     * @return Array of token IDs
     */
    function getTokensByOwner(address owner) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i <= _tokenIdCounter; i++) {
            if (ownerOf(i) == owner) {
                tokenIds[currentIndex] = i;
                currentIndex++;
            }
        }
        
        return tokenIds;
    }
    
    // Owner functions
    function setMintActive(bool _mintActive) external onlyOwner {
        mintActive = _mintActive;
        emit MintStatusChanged(_mintActive);
    }
    
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        (bool success, ) = payable(owner()).call{value: balance}("");
        if (!success) revert WithdrawalFailed();
        emit ContractWithdrawn(owner(), balance);
    }
    
    // Override functions for URI storage
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override(ERC721, ERC721URIStorage) 
        returns (string memory) 
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
    
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
        delete _tokenIPFSHashes[tokenId];
        delete tokenCreators[tokenId];
    }
}
