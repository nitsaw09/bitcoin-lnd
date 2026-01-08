import React, { useState, useEffect } from 'react';
import { Button, Card, Table, Modal, Form } from 'react-bootstrap';
import { transactionService, Transaction } from '../services/api';

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    fromAddress: '',
    toAddress: '',
    amount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await transactionService.getAll();
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await transactionService.create(newTransaction);
      setNewTransaction({ fromAddress: '', toAddress: '', amount: 0 });
      setShowModal(false);
      fetchTransactions();
    } catch (error) {
      console.error('Error creating transaction:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      pending: 'warning',
      confirmed: 'success',
      failed: 'danger',
    };
    return `badge bg-${variants[status] || 'secondary'}`;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Transactions</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          New Transaction
        </Button>
      </div>

      <Card>
        <Card.Body>
          {transactions.length === 0 ? (
            <p>No transactions found</p>
          ) : (
            <Table responsive>
              <thead>
                <tr>
                  <th>From</th>
                  <th>To</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>TX Hash</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="font-monospace">{tx.fromAddress}</td>
                    <td className="font-monospace">{tx.toAddress}</td>
                    <td>{tx.amount} sats</td>
                    <td>
                      <span className={getStatusBadge(tx.status)}>{tx.status}</span>
                    </td>
                    <td className="font-monospace">{tx.txHash || '-'}</td>
                    <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>New Transaction</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateTransaction}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>From Address</Form.Label>
              <Form.Control
                type="text"
                value={newTransaction.fromAddress}
                onChange={(e) => setNewTransaction({ ...newTransaction, fromAddress: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>To Address</Form.Label>
              <Form.Control
                type="text"
                value={newTransaction.toAddress}
                onChange={(e) => setNewTransaction({ ...newTransaction, toAddress: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Amount (sats)</Form.Label>
              <Form.Control
                type="number"
                value={newTransaction.amount}
                onChange={(e) => setNewTransaction({ ...newTransaction, amount: parseInt(e.target.value) })}
                required
                min="1"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Transaction
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Transactions;