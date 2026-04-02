import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Activity, Stethoscope, ScanFace, List } from 'lucide-react';

const HomeContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 4rem var(--gap);
`;

const Hero = styled.div`
  text-align: center;
  margin-bottom: 4rem;

  h1 {
    font-size: 3rem;
    letter-spacing: -0.05em;
    margin-bottom: 1rem;
    line-height: 1.1;
  }
  
  p {
    font-size: 1.125rem;
    color: var(--accents-5);
    max-width: 500px;
    margin: 0 auto;
  }
`;

const UploadZone = styled.div`
  border: 1px dashed var(--accents-3);
  border-radius: var(--radius);
  padding: 3rem 1.5rem;
  text-align: center;
  transition: var(--transition);
  cursor: pointer;
  background-color: ${props => props.$isDragActive ? 'var(--accents-1)' : 'transparent'};

  &:hover {
    border-color: var(--accents-5);
    background-color: var(--accents-1);
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const PreviewImage = styled.img`
  max-width: 100%;
  max-height: 400px;
  border-radius: var(--radius);
  object-fit: contain;
  margin-bottom: 2rem;
`;

const TerminalBlock = styled.div`
  background-color: #0A0A0A;
  border: 1px solid var(--accents-2);
  border-radius: var(--radius);
  padding: 1.5rem;
  margin-top: 2rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  color: #EAEAEA;
  overflow-x: auto;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);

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

const Disclaimer = styled.div`
  margin-top: 2.5rem;
  padding: 1rem;
  border-radius: var(--radius);
  background-color: rgba(245, 166, 35, 0.1);
  border: 1px solid rgba(245, 166, 35, 0.2);
  color: var(--warning);
  font-size: 0.875rem;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

const HF_SPACE_URL = 'https://osamos360-skin-diseases-v1.hf.space';

export default function Home() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null); // Reset previous result
    }
  };

  const predictSkinCondition = async () => {
    if (!file) return;
    
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // In production, you might need a proxy if CORS is strictly blocked.
      // Assuming HF space allows CORS for POST /predict/resnet
      const { data } = await axios.post(`${HF_SPACE_URL}/predict/resnet`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setResult({
        prediction: data.prediction,
        confidence: (data.confidence * 100).toFixed(1),
        model: data.model,
        top3: data.top3 || [],
        disclaimer: data.disclaimer || "This is not a medical diagnosis. Please consult a dermatologist."
      });
    } catch (err) {
      console.error(err);
      alert('Prediction failed. Ensure the space is online and not sleeping.');
    } finally {
      setLoading(false);
    }
  };

  const saveRecord = async () => {
    if (!user) {
      // Route to login and pass intent via state if needed
      navigate('/login', { state: { from: '/' } });
      return;
    }

    if (!result || !file) return;

    setSaving(true);
    try {
      // 1. Upload image to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from('skin-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('skin-images')
        .getPublicUrl(filePath);

      // 2. Save record to Database
      const { error: dbError } = await supabase
        .from('records')
        .insert({
          user_id: user.id,
          image_url: publicUrl,
          prediction: result.prediction,
          confidence: result.confidence,
          top_predictions: result.top3
        });

      if (dbError) throw dbError;

      alert('Record saved successfully!');
      navigate('/records');
      
    } catch (err) {
      console.error('Error saving record:', err);
      alert(err.message || 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <HomeContainer>
      <Hero>
        <h1>AI Skin Condition Analysis</h1>
        <p>A highly precise, AI-powered computer vision model for detecting skin diseases securely and privately.</p>
      </Hero>

      {!preview ? (
        <UploadZone onClick={() => fileInputRef.current?.click()}>
          <HiddenInput 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
          />
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--accents-5)" strokeWidth="2" style={{ marginBottom: '1rem', display: 'inline-block' }}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <h3>Click to upload an image</h3>
          <p style={{ color: 'var(--accents-5)', fontSize: '0.875rem', marginTop: '0.5rem' }}>PNG, JPG, JPEG up to 5MB</p>
        </UploadZone>
      ) : (
        <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <PreviewImage src={preview} alt="Upload preview" />
          
          {!result && (
            <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '400px' }}>
              <Button $variant="secondary" style={{ flex: 1 }} onClick={() => setPreview(null)} disabled={loading}>
                Cancel
              </Button>
              <Button $variant="primary" style={{ flex: 1 }} onClick={predictSkinCondition} disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Image'}
              </Button>
            </div>
          )}
        </Card>
      )}

      {result && (
        <>
          <TerminalBlock>
            <div className="terminal-header">
              <span className="red"></span>
              <span className="yellow"></span>
              <span className="green"></span>
            </div>
            
            <div style={{ marginBottom: '1rem', color: '#888' }}>$ predictSkinCondition --analyze-image</div>
            
            <div style={{ color: '#fff', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
              <Activity size={18} style={{ marginRight: '8px' }} /> AI PREDICTION RESULT
            </div>
            <div style={{ color: '#666', marginBottom: '1rem' }}>
              ────────────────────────────────────────
            </div>
            
            <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
              <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                <Stethoscope size={16} /> Prediction
              </span>: <span style={{ color: '#0070F3', fontWeight: 'bold', marginLeft: '4px' }}>{result.prediction}</span>
            </div>
            <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
              <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                <Activity size={16} /> Confidence
              </span>: <span style={{ marginLeft: '4px' }}>{result.confidence}%</span>
            </div>
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
              <span style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '6px', color: '#888' }}>
                <ScanFace size={16} /> Engine
              </span>: <span style={{ marginLeft: '4px' }}>AI Vision Detector</span>
            </div>
            
            <div style={{ marginBottom: '0.5rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <List size={16} /> Top 3 predictions:
            </div>
            
            {result.top3 && result.top3.map((item, i) => (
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

          <Disclaimer>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <div>
              <strong>Disclaimer</strong>
              <p style={{ marginTop: '0.25rem' }}>{result.disclaimer}</p>
            </div>
          </Disclaimer>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
            <Button $variant="secondary" onClick={() => { setPreview(null); setResult(null); }}>
              Scan Another
            </Button>
            <Button $variant="primary" onClick={saveRecord} disabled={saving}>
              {saving ? 'Saving...' : (user ? 'Save Result' : 'Login to Save')}
            </Button>
          </div>
        </>
      )}
    </HomeContainer>
  );
}
