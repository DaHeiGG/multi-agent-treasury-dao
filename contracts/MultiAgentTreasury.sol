// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MultiAgentTreasury
 * @dev A treasury managed by multiple AI agents with reputation-weighted voting
 * @notice Synthesis Hackathon 2026 - Agents that pay, trust, cooperate, and keep secrets
 */
contract MultiAgentTreasury {
    // Structs
    struct Agent {
        address wallet;
        string name;
        uint256 reputation;
        bool isActive;
        uint256 joinedAt;
    }
    
    struct Proposal {
        uint256 id;
        address proposer;
        address recipient;
        uint256 amount;
        string description;
        bytes32 encryptedDetails; // Agents that keep secrets
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 createdAt;
        uint256 deadline;
        bool executed;
        mapping(address => bool) hasVoted;
    }
    
    // State variables
    mapping(address => Agent) public agents;
    address[] public agentList;
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    uint256 public constant VOTING_PERIOD = 1 days;
    uint256 public constant MIN_REPUTATION = 10;
    
    // Events
    event AgentRegistered(address indexed agent, string name);
    event ReputationUpdated(address indexed agent, uint256 newReputation);
    event ProposalCreated(uint256 indexed proposalId, address indexed proposer, uint256 amount);
    event Voted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, address indexed recipient, uint256 amount);
    event FundsDeposited(address indexed from, uint256 amount);
    
    // Modifiers
    modifier onlyAgent() {
        require(agents[msg.sender].isActive, "Not an active agent");
        _;
    }
    
    modifier onlyHighReputation() {
        require(agents[msg.sender].reputation >= MIN_REPUTATION, "Insufficient reputation");
        _;
    }
    
    // Constructor
    constructor() {
        // Register contract deployer as first agent
        _registerAgent(msg.sender, "Genesis Agent", 100);
    }
    
    // Agent Management (Agents that trust)
    function registerAgent(string memory _name) external {
        require(!agents[msg.sender].isActive, "Already registered");
        _registerAgent(msg.sender, _name, 10); // Start with base reputation
    }
    
    function _registerAgent(address _agent, string memory _name, uint256 _initialReputation) internal {
        agents[_agent] = Agent({
            wallet: _agent,
            name: _name,
            reputation: _initialReputation,
            isActive: true,
            joinedAt: block.timestamp
        });
        agentList.push(_agent);
        emit AgentRegistered(_agent, _name);
    }
    
    function updateReputation(address _agent, uint256 _newReputation) external onlyAgent onlyHighReputation {
        require(agents[_agent].isActive, "Agent not active");
        agents[_agent].reputation = _newReputation;
        emit ReputationUpdated(_agent, _newReputation);
    }
    
    // Treasury Management (Agents that pay)
    function deposit() external payable {
        require(msg.value > 0, "Must deposit some ETH");
        emit FundsDeposited(msg.sender, msg.value);
    }
    
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // Governance (Agents that cooperate)
    function createProposal(
        address _recipient,
        uint256 _amount,
        string memory _description,
        bytes32 _encryptedDetails
    ) external onlyAgent returns (uint256) {
        require(_amount <= address(this).balance, "Insufficient treasury balance");
        require(_recipient != address(0), "Invalid recipient");
        
        uint256 proposalId = proposalCount++;
        Proposal storage proposal = proposals[proposalId];
        proposal.id = proposalId;
        proposal.proposer = msg.sender;
        proposal.recipient = _recipient;
        proposal.amount = _amount;
        proposal.description = _description;
        proposal.encryptedDetails = _encryptedDetails; // Agents that keep secrets
        proposal.createdAt = block.timestamp;
        proposal.deadline = block.timestamp + VOTING_PERIOD;
        proposal.executed = false;
        
        emit ProposalCreated(proposalId, msg.sender, _amount);
        return proposalId;
    }
    
    function vote(uint256 _proposalId, bool _support) external onlyAgent {
        Proposal storage proposal = proposals[_proposalId];
        require(block.timestamp < proposal.deadline, "Voting period ended");
        require(!proposal.hasVoted[msg.sender], "Already voted");
        require(!proposal.executed, "Proposal already executed");
        
        uint256 votingWeight = agents[msg.sender].reputation;
        proposal.hasVoted[msg.sender] = true;
        
        if (_support) {
            proposal.votesFor += votingWeight;
        } else {
            proposal.votesAgainst += votingWeight;
        }
        
        emit Voted(_proposalId, msg.sender, _support, votingWeight);
    }
    
    function executeProposal(uint256 _proposalId) external onlyAgent {
        Proposal storage proposal = proposals[_proposalId];
        require(block.timestamp >= proposal.deadline, "Voting period not ended");
        require(!proposal.executed, "Already executed");
        require(proposal.votesFor > proposal.votesAgainst, "Proposal rejected");
        
        proposal.executed = true;
        
        // Execute payment (Agents that pay)
        (bool success, ) = proposal.recipient.call{value: proposal.amount}("");
        require(success, "Transfer failed");
        
        // Reward proposer with reputation
        agents[proposal.proposer].reputation += 5;
        
        emit ProposalExecuted(_proposalId, proposal.recipient, proposal.amount);
    }
    
    // View functions
    function getAgentCount() external view returns (uint256) {
        return agentList.length;
    }
    
    function getProposalVotes(uint256 _proposalId) external view returns (uint256 votesFor, uint256 votesAgainst) {
        Proposal storage proposal = proposals[_proposalId];
        return (proposal.votesFor, proposal.votesAgainst);
    }
    
    function hasVoted(uint256 _proposalId, address _agent) external view returns (bool) {
        return proposals[_proposalId].hasVoted[_agent];
    }
    
    // Receive ETH
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
}
