function TakenAnswersBox({answers}) {
    return (
        <>
            <div className="answersbox">
                <div className="boxlabel">
                    <h4>ANSWERED</h4>
                </div>
                <div className="boxcontent">
                    {answers.map((answer) => (
                        <p>{answer}</p>
                    ))}
                </div>
            </div>
        </>
    )
}

export default TakenAnswersBox