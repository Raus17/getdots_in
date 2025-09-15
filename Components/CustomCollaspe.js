"use client";
import { useState, useRef, useEffect } from "react";
import { Search, Settings, X, Copy, Link } from "lucide-react";

export default function SearchBox() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [showSettings, setShowSettings] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [copiedItem, setCopiedItem] = useState(null);

  const boxRef = useRef(null);
  const settingsRef = useRef(null);

  // Controls visibility of categories (not results)
  const [visibleTabs, setVisibleTabs] = useState({
    Files: true,
    People: true,
    Fruits: true,
  });

  // Dummy categorized data with mock URLs
  const data = {
    Files: [
      { name: "Report.pdf", url: "https://example.com/report.pdf" },
      { name: "Resume.docx", url: "https://example.com/resume.docx" },
      { name: "Budget.xlsx", url: "https://example.com/budget.xlsx" }
    ],
    People: [
      { name: "John Doe", url: "https://example.com/profile/john-doe" },
      { name: "Jane Smith", url: "https://example.com/profile/jane-smith" },
      { name: "Caroline Dribsson", url: "https://example.com/profile/caroline-dribsson" }
    ],
    Fruits: [
      { name: "Apple", url: "https://example.com/fruits/apple" },
      { name: "Banana", url: "https://example.com/fruits/banana" },
      { name: "Mango", url: "https://example.com/fruits/mango" },
      { name: "Orange", url: "https://example.com/fruits/orange" },
      { name: "Grapes", url: "https://example.com/fruits/grapes" }
    ],
  };

  // Helper to filter results by query
  const filterData = (items) =>
    items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));

  // Get filtered results for each category
  const getFilteredResultsByCategory = () => {
    const filteredByCategory = {};
    Object.keys(data).forEach((category) => {
      if (visibleTabs[category]) {
        filteredByCategory[category] = filterData(data[category]);
      }
    });
    return filteredByCategory;
  };

  // Build results dynamically - only when there's a query
  let results = [];
  let resultsByCategory = {};
  
  if (query.trim()) {
    resultsByCategory = getFilteredResultsByCategory();
    
    if (activeTab === "All") {
      Object.keys(resultsByCategory).forEach((category) => {
        results = [...results, ...resultsByCategory[category]];
      });
    } else if (resultsByCategory[activeTab]) {
      results = resultsByCategory[activeTab];
    }
  }

  // Get count for each tab
  const getTabCount = (tabName) => {
    if (!query.trim()) return 0;
    
    if (tabName === "All") {
      return Object.values(resultsByCategory).reduce((total, items) => total + items.length, 0);
    }
    return resultsByCategory[tabName]?.length || 0;
  };

  // Copy link functionality
  const handleCopyLink = async (url, itemName) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedItem(itemName);
      setTimeout(() => setCopiedItem(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        // Check if settings dropdown is open and if click is outside it too
        if (!showSettings || (settingsRef.current && !settingsRef.current.contains(event.target))) {
          setIsOpen(false);
          setShowSettings(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSettings]);

  const shouldShowDropdown = isOpen && query.trim();

  return (
    <div ref={boxRef} className="relative w-full max-w-3xl mx-auto">
      {/* Search Input */}
      <div
        className={`flex items-center w-[600px] gap-2 bg-white shadow-md px-6 py-4 border border-gray-200 transition-all duration-300 ${
          shouldShowDropdown ? "rounded-t-2xl" : "rounded-xl"
        }`}
      >
        <Search className="w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          className="flex-1 outline-none bg-transparent text-gray-700"
        />

        {/* Clear Button */}
        {query && (
          <button
            onClick={() => setQuery("")}
            className="text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Results Dropdown - only show when there's a query */}
      <div
        className={`absolute left-0 right-0 bg-white border border-t-0 border-gray-200 rounded-b-2xl shadow-md overflow-hidden transition-all duration-300 ease-in-out ${
          shouldShowDropdown ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {/* Tabs + Settings - show when there's a query */}
        {query.trim() && (
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 text-sm">
            {/* Tabs */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => setActiveTab("All")}
                className={`pb-1 flex items-center gap-2 ${
                  activeTab === "All"
                    ? "border-b-2 border-black font-medium"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                All
                <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                  {getTabCount("All")}
                </span>
              </button>
              {Object.keys(visibleTabs).map(
                (tab) =>
                  visibleTabs[tab] && (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-1 flex items-center gap-2 ${
                        activeTab === tab
                          ? "border-b-2 border-black font-medium"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {tab}
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                        {getTabCount(tab)}
                      </span>
                    </button>
                  )
              )}
            </div>

            {/* Settings Button */}
            <button
              onClick={() => setShowSettings((prev) => !prev)}
              className="text-gray-500 hover:text-gray-700"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Results */}
        <div className="max-h-[22rem] overflow-y-auto">
          {query.trim() && results.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {results.map((item, index) => (
                <li
                  key={index}
                  className="group relative flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                  onMouseEnter={() => setHoveredItem(index)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <span className="text-gray-700">{item.name}</span>
                  
                  {/* Copy Link Button - appears on hover */}
                  <div className={`flex items-center gap-2 transition-opacity duration-200 ${
                    hoveredItem === index ? 'opacity-100' : 'opacity-0'
                  }`}>
                    {copiedItem === item.name ? (
                      <span className="text-xs text-green-600 font-medium">Copied!</span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyLink(item.url, item.name);
                        }}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                        title="Copy link"
                      >
                        <Link className="w-3 h-3" />
                        Copy link
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : query.trim() ? (
            <p className="px-4 py-3 text-gray-500">No results found</p>
          ) : null}
        </div>
      </div>

      {/* Settings Dropdown */}
      {showSettings && (
        <div
          ref={settingsRef}
          className="absolute right-5 top-[6rem] w-48 bg-white border-gray-300 border rounded-xl shadow-md p-2 z-10 transition-opacity duration-300 ease-in-out"
        >
          {Object.keys(visibleTabs).map((category) => (
            <label
              key={category}
              className="flex items-center justify-between px-2 py-2 cursor-pointer hover:bg-gray-50 rounded-md"
            >
              <span>{category}</span>
              <input
                type="checkbox"
                checked={visibleTabs[category]}
                onChange={() =>
                  setVisibleTabs((prev) => ({
                    ...prev,
                    [category]: !prev[category],
                  }))
                }
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}