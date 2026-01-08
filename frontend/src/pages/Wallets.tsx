import React, { useState, useEffect } from 'react';
import { Button, Card, Table, Modal, Form } from 'react-bootstrap';
import { walletService, Wallet } from '../services/api';

const Wallets: React.FC = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newWallet, setNewWallet] = useState({ address: '', label: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await walletService.getAll();
      setWallets(response.data);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await walletService.create(newWallet);
      setNewWallet({ address: '', label: '' });
      setShowModal(false);
      fetchWallets();
    } catch (error) {
      console.error('Error creating wallet:', error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Wallets</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          Add Wallet
        </Button>
      </div>

      <Card>
        <Card.Body>
          {wallets.length === 0 ? (
            <p>No wallets found</p>
          ) : (
            <Table responsive>
              <thead>
                <tr>
                  <th>Address</th>
                  <th>Label</th>
                  <th>Balance</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {wallets.map((wallet) => (
                  <tr key={wallet.id}>
                    <td className="font-monospace">{wallet.address}</td>
                    <td>{wallet.label || '-'}</td>
                    <td>{wallet.balance} sats</td>
                    <td>{new Date(wallet.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Wallet</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateWallet}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                type="text"
                value={newWallet.address}
                onChange={(e) => setNewWallet({ ...newWallet, address: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Label (Optional)</Form.Label>
              <Form.Control
                type="text"
                value={newWallet.label}
                onChange={(e) => setNewWallet({ ...newWallet, label: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Wallet
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Wallets;