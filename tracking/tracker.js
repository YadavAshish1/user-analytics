(function() {
    const API_ENDPOINT = 'http://localhost:5000/api/events';
    
    // Session Management
    let sessionId = localStorage.getItem('causal_session_id');
    if (!sessionId) {
        sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
        localStorage.setItem('causal_session_id', sessionId);
    }

    function sendEvent(eventType, additionalData = {}) {
        const eventData = {
            session_id: sessionId,
            event_type: eventType,
            page_url: window.location.href,
            timestamp: new Date().toISOString(),
            ...additionalData
        };

        fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData),
            keepalive: true // Ensure event is sent even if page is unloaded
        }).catch(err => console.error('Analytics Error:', err));
    }

    // Track Page View
    sendEvent('page_view');

    // Track Clicks
    window.addEventListener('click', (e) => {
        sendEvent('click', {
            x: e.clientX,
            y: e.clientY,
            target_tag: e.target.tagName,
            target_id: e.target.id || null,
            screen_width: window.innerWidth,
            screen_height: window.innerHeight
        });
    });

    console.log('CausalFunnel Tracker Initialized');
})();
