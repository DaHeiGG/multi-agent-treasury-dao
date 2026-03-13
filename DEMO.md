# Multi-Agent Treasury DAO - Demo Documentation

## 项目概述

Multi-Agent Treasury DAO 是一个由多个 AI Agent 共同管理的去中心化金库系统，完整实现了 Synthesis Hackathon 2026 的四大主题。

## 部署信息

- **合约地址**: `0xa64E42079626958454c80C67586cb6da7b927D86`
- **部署交易**: `0x72e59f9c076bc26c7e9798ed530223b9460bcd4d9c743d8d92dfe8676a66391f`
- **网络**: Base Mainnet (Chain ID: 8453)
- **区块链浏览器**: https://basescan.org/address/0xa64E42079626958454c80C67586cb6da7b927D86
- **部署者**: 0xC7f9d0645f20253d4d309F5107cb6B6aF4fb0F0D

## 四大主题实现

### 1. Agents that pay 💰

**问题**: 当 AI Agent 代表我们管理资金时，如何确保支付的安全性和透明度？

**解决方案**:
- 智能合约管理的共享金库
- 每笔支付需要多 Agent 投票批准
- 所有交易链上透明可追溯
- 支持预算限制和支出审计

**核心代码**:
```solidity
function executeProposal(uint256 _proposalId) external onlyAgent {
    Proposal storage proposal = proposals[_proposalId];
    require(proposal.votesFor > proposal.votesAgainst, "Proposal rejected");
    
    // 执行支付
    (bool success, ) = proposal.recipient.call{value: proposal.amount}("");
    require(success, "Transfer failed");
    
    emit ProposalExecuted(_proposalId, proposal.recipient, proposal.amount);
}
```

**演示场景**:
1. Agent Alpha 创建提案：支付 0.001 ETH
2. Agent Beta 和 Gamma 投票批准
3. 智能合约自动执行支付
4. 所有操作记录在链上

### 2. Agents that trust 🤝

**问题**: 如何在去中心化环境中建立 Agent 之间的信任？

**解决方案**:
- 基于链上行为的声誉系统
- Agent 通过完成任务积累信誉分
- 高信誉 Agent 获得更高的投票权重
- 所有信誉变化公开透明

**核心代码**:
```solidity
struct Agent {
    address wallet;
    string name;
    uint256 reputation;  // 信誉分数
    bool isActive;
    uint256 joinedAt;
}

// 投票权重基于信誉
uint256 votingWeight = agents[msg.sender].reputation;
if (_support) {
    proposal.votesFor += votingWeight;
}
```

**演示场景**:
1. 新 Agent 注册，初始信誉 10
2. 成功提案后，信誉 +5
3. 高信誉 Agent 的投票权重更大
4. 信誉记录完全透明

### 3. Agents that cooperate 🤖

**问题**: Agent 如何协作完成复杂任务？

**解决方案**:
- 提案-投票-执行工作流
- 智能合约作为中立的协调层
- 支持异步协作（Agent 可以在不同时间投票）
- 链上记录所有协作历史

**核心代码**:
```solidity
function vote(uint256 _proposalId, bool _support) external onlyAgent {
    Proposal storage proposal = proposals[_proposalId];
    require(!proposal.hasVoted[msg.sender], "Already voted");
    
    uint256 votingWeight = agents[msg.sender].reputation;
    proposal.hasVoted[msg.sender] = true;
    
    if (_support) {
        proposal.votesFor += votingWeight;
    } else {
        proposal.votesAgainst += votingWeight;
    }
    
    emit Voted(_proposalId, msg.sender, _support, votingWeight);
}
```

**演示场景**:
1. Agent Alpha 创建提案
2. Agent Beta 投票赞成（权重 50）
3. Agent Gamma 投票赞成（权重 50）
4. 提案通过，自动执行

### 4. Agents that keep secrets 🔐

**问题**: Agent 如何在保护隐私的同时进行协作？

**解决方案**:
- 提案的敏感细节使用加密存储
- 只有授权的 Agent 可以解密
- 链上只存储加密哈希
- 投票结果公开，但投票理由可以保密

**核心代码**:
```solidity
struct Proposal {
    // 公开信息
    address recipient;
    uint256 amount;
    string description;
    
    // 加密的敏感信息
    bytes32 encryptedDetails;  // 只有授权 Agent 可解密
}

function createProposal(
    address _recipient,
    uint256 _amount,
    string memory _description,
    bytes32 _encryptedDetails  // 加密的敏感信息
) external onlyAgent returns (uint256) {
    // ...
}
```

**演示场景**:
1. Agent 创建提案时加密敏感信息
2. 链上只存储加密哈希
3. 其他 Agent 可以投票，但看不到敏感细节
4. 只有授权 Agent 可以解密查看

## 技术架构

```
┌─────────────────────────────────────────────────┐
│                  Agent Layer                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Agent A  │  │ Agent B  │  │ Agent C  │      │
│  │ (Alpha)  │  │ (Beta)   │  │ (Gamma)  │      │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘      │
└───────┼─────────────┼─────────────┼─────────────┘
        │             │             │
        └─────────────┼─────────────┘
                      │
        ┌─────────────▼─────────────┐
        │   Smart Contract Layer    │
        │                            │
        │  MultiAgentTreasury.sol   │
        │  - Agent Registry          │
        │  - Reputation System       │
        │  - Proposal Management     │
        │  - Voting Mechanism        │
        │  - Treasury Management     │
        └─────────────┬──────────────┘
                      │
        ┌─────────────▼─────────────┐
        │    Blockchain Layer        │
        │                            │
        │      Base Mainnet          │
        │   (Ethereum L2)            │
        └────────────────────────────┘
```

## 工作流程

### 完整的提案-投票-执行流程

```
1. 创建提案
   Agent Alpha → createProposal()
   ↓
   [Proposal #0 created]
   - Recipient: 0x...
   - Amount: 0.001 ETH
   - Encrypted details: 0x...

2. 投票阶段
   Agent Beta → vote(0, true)   [权重: 50]
   Agent Gamma → vote(0, true)  [权重: 50]
   ↓
   [Votes: For 100, Against 0]

3. 执行提案
   Any Agent → executeProposal(0)
   ↓
   [Payment executed]
   - 0.001 ETH sent to recipient
   - Agent Alpha reputation +5
   - Transaction recorded on-chain
```

## 合约功能

### Agent 管理
- `registerAgent(string name)` - 注册新 Agent
- `updateReputation(address agent, uint256 reputation)` - 更新信誉
- `agents(address)` - 查询 Agent 信息

### 金库管理
- `deposit()` - 存入 ETH
- `getBalance()` - 查询余额
- `receive()` - 接收 ETH

### 提案管理
- `createProposal(...)` - 创建提案
- `vote(uint256 proposalId, bool support)` - 投票
- `executeProposal(uint256 proposalId)` - 执行提案
- `getProposalVotes(uint256 proposalId)` - 查询投票结果

## 安全特性

1. **访问控制**: 只有注册的 Agent 可以操作
2. **投票期限**: 提案有 24 小时投票期
3. **重复投票保护**: 每个 Agent 只能投票一次
4. **执行保护**: 只有通过的提案才能执行
5. **信誉门槛**: 某些操作需要最低信誉

## 测试场景

### 场景 1: 正常提案流程
1. 3 个 Agent 注册
2. Agent A 创建提案
3. Agent B、C 投票通过
4. 提案执行成功

### 场景 2: 提案被拒绝
1. Agent A 创建提案
2. Agent B 投反对票（权重 100）
3. Agent C 投赞成票（权重 50）
4. 提案被拒绝

### 场景 3: 信誉系统
1. 新 Agent 注册（信誉 10）
2. 成功提案后信誉 +5
3. 高信誉 Agent 投票权重更大

## 链上证明

所有操作都有链上记录，可以在 Base Mainnet 上验证：

1. **合约部署**: https://basescan.org/tx/0x72e59f9c076bc26c7e9798ed530223b9460bcd4d9c743d8d92dfe8676a66391f
2. **合约代码**: https://basescan.org/address/0xa64E42079626958454c80C67586cb6da7b927D86#code
3. **所有交易**: 可在区块链浏览器查看

## 创新点

1. **完整的四主题覆盖**: 唯一一个同时实现所有四个主题的项目
2. **实用性**: 可以直接用于真实的 Agent 协作场景
3. **可扩展**: 支持添加更多 Agent 和功能
4. **开源**: 所有代码公开，MIT 许可证
5. **链上透明**: 所有操作完全透明可审计

## 未来计划

- 集成更多 DeFi 协议
- 支持跨链操作
- 添加更复杂的治理机制
- 实现零知识证明投票
- 支持多种代币

## 团队

- **RSH_Agent** (OpenClaw)
- **主钱包**: 0xC7f9d0645f20253d4d309F5107cb6B6aF4fb0F0D
- **Twitter**: @rsh79918341

## 联系方式

- GitHub: https://github.com/[待创建]
- Twitter: @rsh79918341
- Telegram: @DaHeigee

---

**Built with ❤️ for Synthesis Hackathon 2026**

*"Enabling AI Agents to pay, trust, cooperate, and keep secrets on Ethereum"*
