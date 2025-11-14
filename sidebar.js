function getRoomName(roomId) {
    return this.rooms.find(r => r.roomId === roomId)?.name || roomId;
}

function switchRoom(roomId) {
    if (roomId) this.roomId = roomId;
    this.messages = [];
    this.lastSyncToken = '';
    this.fetchMessages();
    this.fetchRoomMembers(); 
}

async function createRoom() {
    if (!this.newRoomName.trim()) return;
    
    try {
        const res = await fetch('https://matrix.org/_matrix/client/r0/createRoom', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.accessToken}`
            },
            body: JSON.stringify({
                name: this.newRoomName.trim(),
                preset: 'public_chat'
            })
        });
        
        const data = await res.json();
        if (data.room_id) {
            this.newRoomName = '';
            await this.fetchRoomsWithNames();
            this.switchRoom(data.room_id);
        } else {
            console.error('Create room failed:', data);
        }
    } catch (e) {
        console.error('Create room error:', e);
    }
}

async function fetchRoomsWithNames() {
    if (!this.accessToken) return;
    
    try {
        const res = await fetch('https://matrix.org/_matrix/client/r0/joined_rooms', {
            headers: { 'Authorization': `Bearer ${this.accessToken}` }
        });
        
        const data = await res.json();
        this.rooms = await Promise.all(
            data.joined_rooms.map(async roomId => {
                const roomRes = await fetch(`https://matrix.org/_matrix/client/r0/rooms/${roomId}/state/m.room.name`, {
                    headers: { 'Authorization': `Bearer ${this.accessToken}` }
                });
                
                if (roomRes.ok) {
                    const roomData = await roomRes.json();
                    return { roomId, name: roomData.name || 'Unnamed Room' };
                }
                return { roomId, name: 'Unnamed Room' };
            })
        );
    } catch (e) {
        console.error('Fetch rooms error:', e);
    }
}