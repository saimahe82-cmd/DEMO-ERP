import React from 'react';

// Shown only when REACT_APP_DEMO_MODE=true in frontend/.env
const DEMO_MODE = process.env.REACT_APP_DEMO_MODE === 'true';

function DemoLoginHint({ email, password, onUse }) {
    if (!DEMO_MODE) return null;

    return (
        <div style={{
            marginTop: '1rem',
            padding: '0.75rem 1rem',
            border: '1px dashed #94a3b8',
            borderRadius: '0.5rem',
            fontSize: '0.8125rem',
            color: '#475569',
            textAlign: 'center',
        }}>
            <div style={{ marginBottom: '0.5rem' }}>
                Demo: <strong>{email}</strong> / <strong>{password}</strong>
            </div>
            <button
                type="button"
                onClick={() => onUse(email, password)}
                style={{
                    cursor: 'pointer',
                    padding: '0.4rem 0.75rem',
                    border: '1px solid #64748b',
                    borderRadius: '0.375rem',
                    background: '#f1f5f9',
                    color: '#1e293b',
                }}
            >
                Fill demo credentials
            </button>
        </div>
    );
}

export default DemoLoginHint;
