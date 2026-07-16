'use strict';

// Mock redis before requiring index.js so the client never connects
jest.mock('../clients/redis', () => ({
  getClient: jest.fn(() => ({
    set: jest.fn().mockResolvedValue('OK'),
    expire: jest.fn().mockResolvedValue(1),
  })),
  get: jest.fn().mockResolvedValue(null),
  set: jest.fn().mockResolvedValue('OK'),
  ttl: jest.fn().mockResolvedValue(9999),
  expire: jest.fn().mockResolvedValue(1),
  SESSION_TTL_SECONDS: 2592000,
  SESSION_REFRESH_THRESHOLD: 1296000,
}));

// Mock the plaid module so no real API calls are made
jest.mock('plaid', () => {
  const mockCreate = jest.fn().mockResolvedValue({
    data: { link_token: 'link-test-token', expiration: '2099-01-01T00:00:00Z', request_id: 'req-1' },
  });

  const Configuration = jest.fn();
  const PlaidApi = jest.fn().mockImplementation(() => ({
    linkTokenCreate: mockCreate,
    itemPublicTokenExchange: jest.fn().mockResolvedValue({
      data: { access_token: 'access-test', item_id: 'item-test' },
    }),
    authGet: jest.fn().mockResolvedValue({ data: { accounts: [], numbers: {} } }),
    transactionsSync: jest.fn().mockResolvedValue({
      data: { added: [], modified: [], removed: [], next_cursor: 'cursor-1', has_more: false },
    }),
    accountsGet: jest.fn().mockResolvedValue({ data: { accounts: [] } }),
    accountsBalanceGet: jest.fn().mockResolvedValue({ data: { accounts: [] } }),
    identityGet: jest.fn().mockResolvedValue({ data: { accounts: [] } }),
    institutionsGetById: jest.fn().mockResolvedValue({ data: { institution: {} } }),
    itemGet: jest.fn().mockResolvedValue({
      data: { item: { institution_id: 'ins_1' } },
    }),
  }));

  return {
    Configuration,
    PlaidApi,
    PlaidEnvironments: { sandbox: 'https://sandbox.plaid.com' },
    Products: {
      Transactions: 'transactions',
      PaymentInitiation: 'payment_initiation',
      Statements: 'statements',
    },
    CraCheckReportProduct: {},
  };
});

const request = require('supertest');
const { app } = require('../index');

describe('GET /api/info', () => {
  it('returns item_id, access_token, and products', async () => {
    const res = await request(app).post('/api/info');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('item_id');
    expect(res.body).toHaveProperty('access_token');
    expect(res.body).toHaveProperty('products');
  });
});

describe('POST /api/create_link_token', () => {
  it('returns a link token', async () => {
    const res = await request(app).post('/api/create_link_token');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('link_token', 'link-test-token');
  });
});

describe('GET /api/auth', () => {
  it('returns auth data', async () => {
    const res = await request(app).get('/api/auth');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('accounts');
  });
});

describe('GET /api/accounts', () => {
  it('returns accounts data', async () => {
    const res = await request(app).get('/api/accounts');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('accounts');
  });
});

describe('GET /api/balance', () => {
  it('returns balance data', async () => {
    const res = await request(app).get('/api/balance');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('accounts');
  });
});
