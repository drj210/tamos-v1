const CovenantGuide = ({ familyMember }) => {
  const messages = {
    Ruby: "Welcome to your home, Ruby. This is your space of rest, formation, and grace.",
    Judah: "Judah, you are called to lead with strength, but never forget how to kneel.",
    Jody: "Jody, faithfulness is louder than visibility. Your presence speaks volumes.",
    Jeralyn: "Jeralyn, you help lives hold together. Your hands are for building the covenant.",
    Jeriah: "Jeriah, you carry the generations forward. Your roots run deep, your branches wide.",
  };

  return (
    <div className="guide-container">
      <p>{messages[familyMember]}</p>
      <button>Next Step</button>
    </div>
  );
};

export default CovenantGuide;
