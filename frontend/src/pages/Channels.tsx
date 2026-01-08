import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal, Form, Table, Badge, Alert } from 'react-bootstrap';
import { channelService, Channel } from '../services/api';

const Channels: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    nodePubkey: '',
    localFundingAmount: 0,
  });

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      const response = await channelService.getAll();
      setChannels(response.data);
    } catch (error) {
      console.error('Error fetching channels:', error);
      setError('Failed to fetch channels');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await channelService.openChannel(formData);
      setShowModal(false);
      setFormData({ nodePubkey: '', localFundingAmount: 0 });
      fetchChannels();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to open channel');
    }
  };

  const handleCloseChannel = async (id: string) => {
    try {
      await channelService.closeChannel(id);
      fetchChannels();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to close channel');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Lightning Channels</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          Open Channel
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        <Col>
          <Card>
            <Card.Header>Active Channels</Card.Header>
            <Card.Body>
              {channels.length === 0 ? (
                <p>No channels found. Open a channel to start using Lightning Network.</p>
              ) : (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Channel ID</th>
                      <th>Remote Pubkey</th>
                      <th>Capacity</th>
                      <th>Local Balance</th>
                      <th>Remote Balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {channels.map((channel) => (
                      <tr key={channel.id}>
                        <td><code>{channel.channelId}</code></td>
                        <td><code>{channel.remotePubkey.substring(0, 20)}...</code></td>
                        <td>{channel.capacity} sats</td>
                        <td>{channel.localBalance} sats</td>
                        <td>{channel.remoteBalance} sats</td>
                        <td>
                          <Badge bg={channel.active ? 'success' : 'secondary'}>
                            {channel.status}
                          </Badge>
                        </td>
                        <td>
                          {channel.active && (
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleCloseChannel(channel.id)}
                            >
                              Close
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Open Lightning Channel</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Node Public Key</Form.Label>
              <Form.Control
                type="text"
                value={formData.nodePubkey}
                onChange={(e) => setFormData({ ...formData, nodePubkey: e.target.value })}
                placeholder="Enter the public key of the node to connect to"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Local Funding Amount (sats)</Form.Label>
              <Form.Control
                type="number"
                value={formData.localFundingAmount}
                onChange={(e) => setFormData({ ...formData, localFundingAmount: parseInt(e.target.value) })}
                placeholder="Amount to fund the channel with"
                min="20000"
                required
              />
              <Form.Text className="text-muted">
                Minimum 20,000 sats required for channel opening
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Open Channel
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Channels;