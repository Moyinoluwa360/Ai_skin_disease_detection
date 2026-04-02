import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Card } from '../components/ui/Card';
import { Activity, Stethoscope, ScanFace, List, X } from 'lucide-react';

const PageContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem var(--gap);
`;

const Header = styled.div`
  margin-bottom: 2rem;
  
  h1 {
    font-size: 2rem;
    margin-bottom: 0.5rem;
  }
  
  p {
    color: var(--accents-5);
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const RecordCard = styled(Card)`
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ImageContainer = styled.div`
  width: 100%;
  height: 200px;
  background-color: var(--accents-1);
  border-bottom: 1px solid var(--accents-2);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Content = styled.div`
  padding: 1.5rem;
  flex: 1;
`;

const DiseaseTitle = styled.h3`
  font-size: 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ConfidenceBadge = styled.span`
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  background-color: var(--accents-2);
  color: var(--fg-color);
`;

const DateText = styled.p`
  font-size: 0.75rem;
  color: var(--accents-5);
  margin-top: 1rem;
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

const ModalContent = styled(Card)`
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  border: 1px solid var(--accents-2);
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  color: var(--accents-5);
  cursor: pointer;
  padding: 0.5rem;
  
  &:hover {
    color: var(--fg-color);
  }
`;

const TerminalBlock = styled.div`
  background-color: #0A0A0A;
  border: 1px solid var(--accents-2);
  border-radius: var(--radius);
  padding: 1.5rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  color: #EAEAEA;
  overflow-x: auto;

  .terminal-header {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1rem;
    
    span {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    .red { background-color: #FF5F56; }
    .yellow { background-color: #FFBD2E; }
    .green { background-color: #27C93F; }
  }

  .confidence-bar {
    display: inline-block;
    height: 8px;
    background-color: var(--fg-color);
    margin-left: 10px;
    border-radius: 4px;
  }
`;

export default function Records() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    if (!user) return;
    
    const fetchRecords = async () => {
      const { data, error } = await supabase
        .from('records')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        setRecords(data);
      }
      setLoading(false);
    };
    
    fetchRecords();
  }, [user]);

  if (loading) {
    return (
      <PageContainer>
        <Header>
          <h1>Your Records</h1>
          <p>Loading your previous scans...</p>
        </Header>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Header>
        <h1>Your Records</h1>
        <p>Review your past skin condition analyses.</p>
      </Header>
      
      {records.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p style={{ color: 'var(--accents-5)' }}>You haven't saved any records yet.</p>
        </Card>
      ) : (
        <Grid>
          {records.map(record => (
            <RecordCard 
              key={record.id} 
              onClick={() => setSelectedRecord(record)} 
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            >
              <ImageContainer>
                <img src={record.image_url} alt={record.prediction} />
              </ImageContainer>
              <Content>
                <DiseaseTitle>
                  {record.prediction}
                  <ConfidenceBadge>{record.confidence}%</ConfidenceBadge>
                </DiseaseTitle>
                <DateText>Analyzed on {new Date(record.created_at).toLocaleDateString()}</DateText>
              </Content>
            </RecordCard>
          ))}
        </Grid>
      )}

      {selectedRecord && (
        <ModalOverlay onClick={() => setSelectedRecord(null)}>
          <ModalContent onClick={e => e.stopPropagation()}>
            <CloseButton onClick={() => setSelectedRecord(null)}><X size={24} /></CloseButton>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Detailed Analysis</h2>
            
            <img 
              src={selectedRecord.image_url} 
              alt="Skin condition" 
              style={{ width: '100%', height: '250px', objectFit: 'contain', backgroundColor: 'var(--accents-1)', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }} 
            />
            
            <TerminalBlock>
              <div className="terminal-header">
                <span className="red"></span>
                <span className="yellow"></span>
                <span className="green"></span>
              </div>
              
              <div style={{ color: '#fff', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                <Activity size={18} style={{ marginRight: '8px' }} /> AI PREDICTION RESULT
              </div>
              <div style={{ color: '#666', marginBottom: '1rem' }}>
                ────────────────────────────────────────
              </div>
              
              <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
                <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                  <Stethoscope size={16} /> Prediction
                </span>: <span style={{ color: '#0070F3', fontWeight: 'bold', marginLeft: '4px' }}>{selectedRecord.prediction}</span>
              </div>
              <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
                <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                  <Activity size={16} /> Confidence
                </span>: <span style={{ marginLeft: '4px' }}>{selectedRecord.confidence}%</span>
              </div>
              <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                  <ScanFace size={16} /> Engine
                </span>: <span style={{ marginLeft: '4px' }}>AI Vision Detector</span>
              </div>

              <div style={{ marginBottom: '0.5rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <List size={16} /> Top 3 predictions:
              </div>
              
              {selectedRecord.top_predictions && selectedRecord.top_predictions.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', paddingLeft: '1.5rem' }}>
                  <span style={{ width: '25px', color: '#888' }}>{i + 1}.</span>
                  <span style={{ width: '120px' }}>{item.disease_class}</span>
                  <span style={{ width: '60px', textAlign: 'right', color: '#888' }}>{(item.confidence * 100).toFixed(1)}%</span>
                  <span 
                    className="confidence-bar" 
                    style={{ width: `${item.confidence * 150}px` }}
                  ></span>
                </div>
              ))}
            </TerminalBlock>
          </ModalContent>
        </ModalOverlay>
      )}
    </PageContainer>
  );
}
