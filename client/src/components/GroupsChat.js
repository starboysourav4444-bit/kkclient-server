import React, { useState, useEffect } from 'react';

export default function GroupChat({ socket, currentUser, onSelectGroup }) {
  const [groups, setGroups] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5001/api/groups')
      .then(res => res.json())
      .then(data => setGroups(data))
      .catch(err => console.error(err));

    fetch('http://localhost:5001/api/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error(err));
  }, []);

  const handleCreateGroup = async () => {
    if (newGroupName.trim() && selectedUsers.length > 0) {
      try {
        const res = await fetch('http://localhost:5001/api/groups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newGroupName,
            members: [currentUser.id, ...selectedUsers]
          })
        });
        const newGroup = await res.json();
        setGroups([...groups, newGroup]);
        setNewGroupName('');
        setSelectedUsers([]);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="group-chat">
      <h2>👫 Groups</h2>

      <div className="create-group">
        <input
          type="text"
          placeholder="Group name"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
        />
        <div className="user-selection">
          {users.map(user => (
            <label key={user.id}>
              <input
                type="checkbox"
                checked={selectedUsers.includes(user.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedUsers([...selectedUsers, user.id]);
                  } else {
                    setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                  }
                }}
              />
              {user.name}
            </label>
          ))}
        </div>
        <button onClick={handleCreateGroup}>Create Group</button>
      </div>

      <div className="groups-list">
        {groups.map(group => (
          <div key={group.id} className="group-item" onClick={() => onSelectGroup(group)}>
            <h3>{group.name}</h3>
            <p>{group.members.length} members</p>
          </div>
        ))}
      </div>
    </div>
  );
}