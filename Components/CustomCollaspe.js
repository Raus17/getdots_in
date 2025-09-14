"use client";
import { useState, useRef, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { IoClose } from "react-icons/io5";

export default function SearchBox() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const boxRef = useRef(null);

  // Dummy categorized data
  const data = {
    Files: ["Report.pdf", "Resume.docx", "Budget.xlsx"],
    People: ["John Doe", "Jane Smith", "Caroline Dribsson"],
    Fruits: ["Apple", "Banana", "Mango", "Orange", "Grapes"],
  };

  // Helper to filter results by query
  const filterData = (items) =>
    items.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

  // Build results dynamically
  let results = [];
  if (activeTab === "All") {
    // Merge results into one flat list
    Object.keys(data).forEach((category) => {
      results = [...results, ...filterData(data[category])];
    });
  } else {
    results = filterData(data[activeTab]);
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={boxRef} className="relative w-full max-w-3xl mx-auto">
      {/* Search Input */}
      <div
        className={`flex items-center w-[600px] gap-2 bg-white shadow-md px-6 py-4 border border-gray-200 transition-all duration-300 ${
          isOpen ? "rounded-t-2xl" : "rounded-xl"
        }`}
      >
        <FiSearch className="w-5 h-5 text-gray-500" />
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
            <IoClose className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      <div
        className={`absolute left-0 right-0 bg-white border border-t-0 border-gray-200 rounded-b-2xl shadow-md overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {/* Tabs */}
        <div className="flex items-center gap-6 px-4 py-2 border-b border-gray-100 text-sm">
          {["All", ...Object.keys(data)].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-1 ${
                activeTab === tab
                  ? "border-b-2 border-black font-medium"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[22rem] overflow-y-auto">
          {results.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {results.map((item, index) => (
                <li
                  key={index}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-gray-500">No results found</p>
          )}
        </div>
      </div>
    </div>
  );
}
