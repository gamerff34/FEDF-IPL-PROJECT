import React, { useRef, useState } from 'react';

const UncontrolledSearch = ({ onSearch, label = 'Search players', placeholder = 'Type 2+ letters...' }) => {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = inputRef.current?.value.trim() || '';
    if (value.length < 2) {
      setError('Please enter at least 2 characters.');
      return;
    }
    setError('');
    onSearch(value);
  };

  return (
    <form className="uncontrolled-search" onSubmit={handleSubmit}>
      <label htmlFor="uncontrolled-search-input">{label}</label>
      <div className="search-row">
        <input
          id="uncontrolled-search-input"
          type="text"
          ref={inputRef}
          placeholder={placeholder}
          aria-label={label}
        />
        <button type="submit">Search</button>
      </div>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
};

export default UncontrolledSearch;
