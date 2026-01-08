import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { walletService, transactionService, channelService, invoiceService, Wallet, Transaction, Channel, Invoice } from '../services/api';

const Dashboard: React.FC = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [walletsRes, transactionsRes, channelsRes, invoicesRes] = await Promise.all([
          walletService.getAll(),
          transactionService.getAll(),
          channelService.getAll(),
          invoiceService.getAll(),
        ]);
        setWallets(walletsRes.data);
        setTransactions(transactionsRes.data.slice(0, 5));
        setChannels(channelsRes.data);
        setInvoices(invoicesRes.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const activeChannels = channels.filter(c => c.active).length;
  const pendingInvoices = invoices.filter(i => i.status === 'pending').length;

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Lightning Network Dashboard</h1>
      <Row className="mb-4">
        <Col md={3}>
          <Card>
            <Card.Body>
              <Card.Title>Total Wallets</Card.Title>
              <Card.Text className="h3">{wallets.length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card>
            <Card.Body>
              <Card.Title>Total Balance</Card.Title>
              <Card.Text className="h3">{totalBalance} sats</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card>
            <Card.Body>
              <Card.Title>Active Channels</Card.Title>
              <Card.Text className="h3">{activeChannels}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card>
            <Card.Body>
              <Card.Title>Pending Invoices</Card.Title>
              <Card.Text className="h3">{pendingInvoices}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row>
        <Col md={6}>
          <Card>
            <Card.Header>Recent Transactions</Card.Header>
            <Card.Body>
              {transactions.length === 0 ? (
                <p>No transactions found</p>
              ) : (
                <div>
                  {transactions.map((tx) => (
                    <div key={tx.id} className="border-bottom py-2">
                      <div className="d-flex justify-content-between">
                        <span>{tx.fromAddress} → {tx.toAddress}</span>
                        <span>{tx.amount} sats</span>
                      </div>
                      <small className="text-muted">{tx.status}</small>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>Recent Invoices</Card.Header>
            <Card.Body>
              {invoices.length === 0 ? (
                <p>No invoices found</p>
              ) : (
                <div>
                  {invoices.map((invoice) => (
                    <div key={invoice.id} className="border-bottom py-2">
                      <div className="d-flex justify-content-between">
                        <span>{invoice.description || 'No description'}</span>
                        <span>{invoice.amount} sats</span>
                      </div>
                      <small className="text-muted">{invoice.status}</small>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;