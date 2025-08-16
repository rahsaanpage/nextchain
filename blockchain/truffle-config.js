module.exports = {
  networks: {
    development: {
      host: "ganache",
      port: 8545,
      network_id: 1337,
      gas: 6721975,
      gasPrice: 20000000000,
    },
    local: {
      host: "127.0.0.1",
      port: 8545,
      network_id: 1337,
      gas: 6721975,
      gasPrice: 20000000000,
    }
  },

  mocha: {
    timeout: 100000
  },

  compilers: {
    solc: {
      version: "0.8.19",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        },
        evmVersion: "byzantium"
      }
    }
  },

  contracts_directory: './contracts/',
  contracts_build_directory: './build/contracts/',

  db: {
    enabled: false
  }
};